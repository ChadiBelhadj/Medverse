import pytesseract
import cv2
import numpy as np
from PIL import Image
import os
import re
import pandas as pd
import sys

# Configuration pour Windows - ajustez selon votre installation
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
os.environ['TESSDATA_PREFIX'] = r'C:\Program Files\Tesseract-OCR\tessdata'

class LiverDataExtractor:
    def __init__(self, debug=True):
        """
        Initialise l'extracteur de données pour le rapport de maladie du foie
        
        Args:
            debug (bool): Si True, affiche des informations de débogage
        """
        self.debug = debug
        self.fields = ['Total Bilirubin', 'Direct Bilirubin', 'Alkaline Phosphatase', 
                       'SGPT (ALT)', 'SGOT (AST)', 'Total Proteins', 'Albumin', 'A/G Ratio']
        self.check_tesseract()
    
    def check_tesseract(self):
        """Vérifie si Tesseract est correctement installé"""
        try:
            version = pytesseract.get_tesseract_version()
            if self.debug:
                print(f"✓ Tesseract OCR détecté (version {version})")
            return True
        except Exception as e:
            print(f"✗ Erreur Tesseract: {e}")
            print("Veuillez installer Tesseract OCR et configurer le chemin correctement.")
            return False
    
    def preprocess_image(self, image_path, method='adaptive'):
        """
        Prétraite l'image pour améliorer l'OCR
        
        Args:
            image_path (str): Chemin vers l'image
            method (str): Méthode de prétraitement ('adaptive', 'otsu', 'basic', 'resize')
            
        Returns:
            np.array: Image prétraitée
        """
        try:
            img = cv2.imread(image_path)
            if img is None:
                raise ValueError(f"Impossible de lire l'image: {image_path}")
            
            # Redimensionner l'image pour améliorer la lisibilité (augmenter la résolution)
            if method == 'resize':
                scale_percent = 150  # Augmenter la taille de 150%
                width = int(img.shape[1] * scale_percent / 100)
                height = int(img.shape[0] * scale_percent / 100)
                img = cv2.resize(img, (width, height), interpolation=cv2.INTER_CUBIC)
            
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            if method == 'adaptive':
                binary = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                                              cv2.THRESH_BINARY, 11, 2)
            elif method == 'otsu':
                _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            elif method == 'resize':
                _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            else:
                _, binary = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)
            
            # Réduction du bruit avec un filtre bilatéral pour préserver les bords
            processed = cv2.bilateralFilter(binary, 9, 75, 75)
            return processed
        except Exception as e:
            print(f"Erreur de prétraitement: {e}")
            return None
    
    def extract_with_tesseract(self, image, config=''):
        """
        Extrait le texte avec Tesseract
        
        Args:
            image: Image à traiter (numpy array ou PIL Image)
            config (str): Configuration Tesseract
            
        Returns:
            str: Texte extrait
        """
        try:
            if isinstance(image, np.ndarray):
                image = Image.fromarray(image)
            
            if not config:
                config = r'--oem 3 --psm 6'
            
            text = pytesseract.image_to_string(image, config=config)
            return text
        except Exception as e:
            print(f"Erreur OCR: {e}")
            return ""
    
    def extract_table_data(self, image_path):
        """
        Tente d'extraire les données au format tableau
        
        Args:
            image_path (str): Chemin vers l'image
            
        Returns:
            pd.DataFrame: Données extraites
        """
        try:
            img = cv2.imread(image_path)
            custom_config = r'--oem 3 --psm 6 -c tessedit_char_whitelist="0123456789.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/ "'
            df = pytesseract.image_to_data(img, config=custom_config, output_type=pytesseract.Output.DATAFRAME)
            
            if self.debug:
                print("Données tabulaires extraites:")
                print(df.head())
            
            return df
        except Exception as e:
            print(f"Erreur extraction tableau: {e}")
            return None
    
    def extract_with_multiple_methods(self, image_path):
        """
        Tente plusieurs méthodes d'extraction
        
        Args:
            image_path (str): Chemin vers l'image
            
        Returns:
            dict: Valeurs extraites par champ
        """
        results = {}
        
        preprocessing_methods = ['adaptive', 'otsu', 'basic', 'resize']
        ocr_configs = [
            r'--oem 3 --psm 6',  # Automatique
            r'--oem 3 --psm 4',  # Une colonne
            r'--oem 3 --psm 3',  # Texte dense
            r'--oem 3 --psm 11 -c tessedit_char_whitelist="0123456789.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/ ."'  # Texte brut
        ]
        
        extracted_texts = []
        
        for method in preprocessing_methods:
            processed = self.preprocess_image(image_path, method)
            if processed is None:
                continue
            for config in ocr_configs:
                text = self.extract_with_tesseract(processed, config)
                extracted_texts.append(text)
        
        for config in ocr_configs:
            text = self.extract_with_tesseract(Image.open(image_path), config)
            extracted_texts.append(text)
        
        if self.debug:
            print(f"Nombre de textes extraits: {len(extracted_texts)}")
            print("Aperçu des textes extraits :")
            for i, text in enumerate(extracted_texts):
                print(f"Texte {i}: {text[:100]}...")
        
        # Définir des patterns regex plus robustes
        patterns = {
            'Total Bilirubin': [r'Total\s*Bilirubin\s*[:|=]?\s*(\d+\.?\d*)\s*(?:mg/dL)?', r'Bilirubin\s*Total\s*[:|=]?\s*(\d+\.?\d*)'],
            'Direct Bilirubin': [r'Direct\s*Bilirubin\s*[:|=]?\s*(\d+\.?\d*)\s*(?:mg/dL)?', r'Bilirubin\s*Direct\s*[:|=]?\s*(\d+\.?\d*)'],
            'Alkaline Phosphatase': [r'Alkaline\s*Phosphatase\s*[:|=]?\s*(\d+)\s*(?:U/L)?', r'Phosphatase\s*Alkaline\s*[:|=]?\s*(\d+)'],
            'SGPT (ALT)': [r'SGPT\s*\(ALT\)\s*[:|=]?\s*(\d+)\s*(?:U/L)?', r'ALT\s*[:|=]?\s*(\d+)', r'SGPT\s*[:|=]?\s*(\d+)'],
            'SGOT (AST)': [r'SGOT\s*\(AST\)\s*[:|=]?\s*(\d+)\s*(?:U/L)?', r'AST\s*[:|=]?\s*(\d+)', r'SGOT\s*[:|=]?\s*(\d+)'],
            'Total Proteins': [r'Total\s*Proteins\s*[:|=]?\s*(\d+\.?\d*)\s*(?:g/dL)?', r'Proteins\s*Total\s*[:|=]?\s*(\d+\.?\d*)'],
            'Albumin': [r'Albumin\s*[:|=]?\s*(\d+\.?\d*)\s*(?:g/dL)?'],
            'A/G Ratio': [r'A/G\s*Ratio\s*[:|=]?\s*(\d*\.?\d+)\s*', r'A\s*/\s*G\s*Ratio\s*[:|=]?\s*(\d*\.?\d+)', r'Ratio\s*A/G\s*[:|=]?\s*(\d*\.?\d+)']
        }
        
        for field in self.fields:
            for pattern in patterns[field]:
                for text in extracted_texts:
                    match = re.search(pattern, text, re.IGNORECASE)
                    if match:
                        value = match.group(1).replace(',', '.')
                        try:
                            # Validation des valeurs pour éviter des erreurs
                            if field in ['Alkaline Phosphatase', 'SGPT (ALT)', 'SGOT (AST)']:
                                temp_value = int(value)
                                if temp_value < 0 or temp_value > 10000:  # Limites réalistes
                                    continue
                                results[field] = temp_value
                            else:
                                temp_value = float(value)
                                if temp_value < 0 or temp_value > 1000:  # Limites réalistes pour les valeurs décimales
                                    continue
                                results[field] = temp_value
                            break
                        except ValueError:
                            continue
                if field in results:
                    break
            if field not in results and self.debug:
                print(f"Échec de l'extraction pour le champ: {field}")
        
        return results
    
    def get_liver_array(self, image_path):
        """
        Extrait les données de maladie du foie et les retourne dans le format demandé
        
        Args:
            image_path (str): Chemin vers l'image
            
        Returns:
            list: Liste avec les valeurs dans l'ordre spécifié, ou liste vide si un champ critique est manquant
        """
        extracted_values = self.extract_with_multiple_methods(image_path)
        
        if self.debug:
            print("Valeurs extraites:")
            for field, value in extracted_values.items():
                print(f"  {field}: {value}")
        
        result = []
        for field in self.fields:
            if field in extracted_values:
                result.append(extracted_values[field])
            else:
                if self.debug:
                    print(f"Champ manquant: {field}. Extraction annulée.")
                return []
        
        return result

# Exécution principale
if __name__ == "__main__":
    if len(sys.argv) > 1:
        image_path = sys.argv[1]
    else:
        image_path = "Liver_Disease_Report_Mohamed_Amine_page-0001.jpg"  # Chemin par défaut
    
    extractor = LiverDataExtractor(debug=True)
    liver_array = extractor.get_liver_array(image_path)
    
    print("\nTableau final de données de maladie du foie:")
    print(liver_array)
    
    print("\nVérification des valeurs extraites:")
    for i, field in enumerate(extractor.fields):
        if liver_array:
            print(f"{field}: {liver_array[i]}")
        else:
            print("Aucune donnée extraite. Vérifiez l'image ou la configuration OCR.")
            break
    
    # Formatage final comme demandé
    #if liver_array:
    #    test_data_raw = np.array([liver_array])
    #    print("\nDonnées formatées pour analyse (NumPy array):")
    #    print(test_data_raw)

    ### il faut entrer le sex et le age 
    #Age of the patient,Gender of the patient,Total Bilirubin,Direct Bilirubin,�Alkphos Alkaline Phosphotase,�Sgpt Alamine Aminotransferase,Sgot Aspartate Aminotransferase,Total Protiens,�ALB Albumin,A/G Ratio Albumin and Globulin Ratio,Result
