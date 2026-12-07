import pytesseract
import cv2
import numpy as np
from PIL import Image
import os
import re
import pandas as pd
import sys
from sklearn.preprocessing import LabelEncoder

# Configuration pour Windows - ajustez selon votre installation
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
os.environ['TESSDATA_PREFIX'] = r'C:\Program Files\Tesseract-OCR\tessdata'

class HeartFailureDataExtractor:
    def __init__(self, debug=True):
        """
        Initialise l'extracteur de données
        
        Args:
            debug (bool): Si True, affiche des informations de débogage
        """
        self.debug = debug
        self.fields = ['Age', 'Sex', 'ChestPainType', 'Cholesterol', 
                       'FastingBS',  'MaxHR', 'ExerciseAngina', 
                       'Oldpeak', 'ST_Slope']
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
            method (str): Méthode de prétraitement ('adaptive', 'otsu', 'basic')
            
        Returns:
            np.array: Image prétraitée
        """
        try:
            img = cv2.imread(image_path)
            if img is None:
                raise ValueError(f"Impossible de lire l'image: {image_path}")
            
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            if method == 'adaptive':
                binary = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                                              cv2.THRESH_BINARY, 11, 2)
            elif method == 'otsu':
                _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            else:
                _, binary = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)
            
            processed = cv2.medianBlur(binary, 3)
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
        preprocessing_methods = ['adaptive', 'otsu', 'basic']
        ocr_configs = [
            r'--oem 3 --psm 6',
            r'--oem 3 --psm 4',
            r'--oem 3 --psm 11 -c tessedit_char_whitelist="0123456789.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/ "'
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
        
        patterns = {
            'Age': [r'Age\s*[:\s]?\s*(\d+)\s*(?:years)?', r'Age\s*[:\s]?\s*(\d+)'],
            'Sex': [r'Sex\s*[:\s]?\s*([MF]\w*)', r'Sex\s*[:\s]?\s*([MF])'],
            'ChestPainType': [r'Chest\s*Pain\s*Type\s*[:\s]?\s*(\w+)', r'Chest\s*Pain\s*[:\s]?\s*(\w+)'],
            'RestingBP': [r'Resting\s*Blood\s*Pressure\s*[:\s]?\s*(\d+)\s*(?:mmHg)?', r'Blood\s*Pressure\s*[:\s]?\s*(\d+)'],
            'Cholesterol': [r'Cholesterol\s*[:\s]?\s*(\d+)\s*(?:mg/dL)?', r'Chol\w*\s*[:\s]?\s*(\d+)'],
            'FastingBS': [r'Fasting\s*Blood\s*Sugar\s*[:\s]?\s*([No\sDiabetes|Diabetes]+)', r'Fasting\s*Sugar\s*[:\s]?\s*([No\sDiabetes|Diabetes]+)'],
            'RestingECG': [r'Resting\s*ECG\s*[:\s]?\s*(\w+)', r'ECG\s*[:\s]?\s*(\w+)'],
            'MaxHR': [r'Maximum\s*Heart\s*Rate\s*[:\s]?\s*(\d+)\s*(?:bpm)?', r'Heart\s*Rate\s*[:\s]?\s*(\d+)'],
            'ExerciseAngina': [r'Exercise\s*Angina\s*[:\s]?\s*(Yes|No|Normal)', r'Angina\s*[:\s]?\s*(Yes|No|Normal)'],
            'Oldpeak': [r'Oldpeak\s*[:\s]?\s*(\d+\.?\d*)\s*(?:mm)?', r'Oldpeak\s*[:\s]?\s*(\d+\.?\d*)'],
            'ST_Slope': [r'ST\s*Slope\s*[:\s]?\s*(\w+)', r'Slope\s*[:\s]?\s*(\w+)']
        }
        
        for field in self.fields:
            for pattern in patterns[field]:
                for text in extracted_texts:
                    match = re.search(pattern, text, re.IGNORECASE)
                    if match:
                        value = match.group(1).replace(',', '.')
                        try:
                            if field in ['Age', 'RestingBP', 'Cholesterol', 'MaxHR']:
                                temp_value = int(value)
                                if field == 'Age' and (temp_value < 0 or temp_value > 120):
                                    continue
                                if field == 'RestingBP' and (temp_value < 50 or temp_value > 250):
                                    continue
                                if field == 'Cholesterol' and (temp_value < 100 or temp_value > 600):
                                    continue
                                if field == 'MaxHR' and (temp_value < 50 or temp_value > 220):
                                    continue
                                results[field] = temp_value
                            elif field == 'Oldpeak':
                                temp_value = float(value)
                                if temp_value < -5 or temp_value > 5:
                                    continue
                                results[field] = temp_value
                            elif field == 'FastingBS':
                                results[field] = 0 if value == 'No Diabetes' else 1
                            else:
                                results[field] = value
                            break
                        except ValueError:
                            continue
                if field in results:
                    break
        
        return results
    
    def get_heart_failure_array(self, image_path):
        """
        Extrait les données du rapport d'insuffisance cardiaque, encode les champs catégoriels,
        et retourne dans le format demandé
        
        Args:
            image_path (str): Chemin vers l'image
            
        Returns:
            list: Liste des valeurs dans l'ordre spécifié, ou liste vide si un champ est manquant
        """
        extracted_values = self.extract_with_multiple_methods(image_path)
        
        if self.debug:
            print("Valeurs extraites brutes:")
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
        
        # Convertir en DataFrame pour appliquer LabelEncoder
        df = pd.DataFrame([result], columns=self.fields)
        
        # Copie profonde pour éviter de modifier les données originales
        df_encoded = df.copy(deep=True)
        
        # Initialiser LabelEncoder
        le = LabelEncoder()
        
        # Encoder les champs catégoriels
        categorical_fields = ['Sex', 'ChestPainType', 'RestingECG', 'ExerciseAngina', 'ST_Slope']
        for field in categorical_fields:
            if field in df_encoded.columns:
                df_encoded[field] = le.fit_transform(df_encoded[field].astype(str))
        
        # Retourner le tableau final sous forme de liste
        final_array = df_encoded.iloc[0].tolist()
        
        if self.debug:
            print("\nValeurs après encodage:")
            for field, value in zip(self.fields, final_array):
                print(f"  {field}: {value}")
        
        return final_array


# Exécution principale
if __name__ == "__main__":
    if len(sys.argv) > 1:
        image_path = sys.argv[1]
    else:
        image_path = "Heart_Failure_Report_Mohamed_Amine_page-0001.jpg"
    
    extractor = HeartFailureDataExtractor(debug=True)
    heart_failure_array = extractor.get_heart_failure_array(image_path)
    
    print("\nTableau final de données d'insuffisance cardiaque (après encodage):")
    print(heart_failure_array)
    
    print("\nVérification des valeurs extraites:")
    for i, field in enumerate(extractor.fields):
        if heart_failure_array:
            print(f"{field}: {heart_failure_array[i]}")
        else:
            print("Aucune donnée extraite. Vérifiez l'image ou la configuration OCR.")
            break