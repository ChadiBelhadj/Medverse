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

class DiabetesDataExtractor:
    def __init__(self, debug=True):
        """
        Initialise l'extracteur de données
        
        Args:
            debug (bool): Si True, affiche des informations de débogage
        """
        self.debug = debug
        self.fields = ['Pregnancies', 'Glucose', 'BloodPressure', 'SkinThickness', 
                       'Insulin', 'BMI', 'DiabetesPedigreeFunction', 'Age']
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
            # Lire l'image
            img = cv2.imread(image_path)
            if img is None:
                raise ValueError(f"Impossible de lire l'image: {image_path}")
            
            # Conversion en niveaux de gris
            gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
            
            # Différentes méthodes de prétraitement
            if method == 'adaptive':
                # Seuillage adaptatif
                binary = cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C,
                                              cv2.THRESH_BINARY, 11, 2)
            elif method == 'otsu':
                # Seuillage d'Otsu
                _, binary = cv2.threshold(gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
            else:
                # Seuillage simple
                _, binary = cv2.threshold(gray, 150, 255, cv2.THRESH_BINARY)
            
            # Réduction du bruit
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
            # Si l'image est un numpy array, la convertir en PIL Image
            if isinstance(image, np.ndarray):
                image = Image.fromarray(image)
            
            # Configuration par défaut si non spécifiée
            if not config:
                config = r'--oem 3 --psm 6'
            
            # OCR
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
            # Configuration OCR pour détecter les tableaux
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
        
        # Essayer différentes configurations de prétraitement
        preprocessing_methods = ['adaptive', 'otsu', 'basic']
        ocr_configs = [
            r'--oem 3 --psm 6',  # Automatique avec orientation et segmentation
            r'--oem 3 --psm 4',  # Assume une seule colonne de texte
            r'--oem 3 --psm 11 -c tessedit_char_whitelist="0123456789.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/ "'  # Texte brut
        ]
        
        extracted_texts = []
        
        # Essayer chaque combinaison de méthode et configuration
        for method in preprocessing_methods:
            processed = self.preprocess_image(image_path, method)
            if processed is None:
                continue
                
            for config in ocr_configs:
                text = self.extract_with_tesseract(processed, config)
                extracted_texts.append(text)
        
        # Essayer aussi l'image originale sans prétraitement
        for config in ocr_configs:
            text = self.extract_with_tesseract(Image.open(image_path), config)
            extracted_texts.append(text)
        
        if self.debug:
            print(f"Nombre de textes extraits: {len(extracted_texts)}")
            # Ajouter un aperçu des textes extraits pour déboguer
            print("Aperçu des textes extraits :")
            for i, text in enumerate(extracted_texts):
                print(f"Texte {i}: {text[:100]}...")  # Limiter à 100 caractères pour lisibilité
        
        # Définir les patterns regex pour chaque champ, ajustés pour l'image
        # Définir les patterns regex pour chaque champ, ajustés pour le rapport d'insuffisance cardiaque
        patterns = {
            'Age': [r'Age\s*[:\s]?\s*(\d+)\s*(?:years)?', r'Age\s*[:\s]?\s*(\d+)'],
            'Sex': [r'Sex\s*[:\s]?\s*([MF]\w*)', r'Sex\s*[:\s]?\s*([MF])'],
            'Chest Pain Type': [r'Chest\s*Pain\s*Type\s*[:\s]?\s*(\w+)', r'Chest\s*Pain\s*[:\s]?\s*(\w+)'],
            'Resting Blood Pressure': [r'Resting\s*Blood\s*Pressure\s*[:\s]?\s*(\d+)\s*(?:mmHg)?', r'Blood\s*Pressure\s*[:\s]?\s*(\d+)'],
            'Cholesterol': [r'Cholesterol\s*[:\s]?\s*(\d+)\s*(?:mg/dL)?', r'Chol\w*\s*[:\s]?\s*(\d+)'],
            'Fasting Blood Sugar': [r'Fasting\s*Blood\s*Sugar\s*[:\s]?\s*([No\sDiabetes|Diabetes]+)', r'Fasting\s*Sugar\s*[:\s]?\s*([No\sDiabetes|Diabetes]+)'],
            'Resting ECG': [r'Resting\s*ECG\s*[:\s]?\s*(\w+)', r'ECG\s*[:\s]?\s*(\w+)'],
            'Maximum Heart Rate': [r'Maximum\s*Heart\s*Rate\s*[:\s]?\s*(\d+)\s*(?:bpm)?', r'Heart\s*Rate\s*[:\s]?\s*(\d+)'],
            'Exercise Angina': [r'Exercise\s*Angina\s*[:\s]?\s*(Yes|No)', r'Angina\s*[:\s]?\s*(Yes|No)'],
            'Oldpeak': [r'Oldpeak\s*[:\s]?\s*(\d+\.?\d*)\s*(?:mm)?', r'Oldpeak\s*[:\s]?\s*(\d+\.?\d*)'],
            'ST Slope': [r'ST\s*Slope\s*[:\s]?\s*(\w+)', r'Slope\s*[:\s]?\s*(\w+)'],
            'Diagnosis': [r'Diagnosis\s*[:\s]?\s*([Heart\sDisease|No\sHeart\sDisease]+)', r'Diag\w*\s*[:\s]?\s*([Heart\sDisease|No\sHeart\sDisease]+)']
        }
        
        # Pour chaque champ, essayer tous les patterns sur tous les textes extraits
        for field in self.fields:
            for pattern in patterns[field]:
                for text in extracted_texts:
                    match = re.search(pattern, text, re.IGNORECASE)
                    if match:
                        value = match.group(1).replace(',', '.')
                        try:
                            if field == 'Pregnancies':
                                # Validation pour Pregnancies : limiter à des valeurs réalistes (par exemple, 0 à 20)
                                temp_value = int(value)
                                if temp_value > 20:  # Si la valeur est trop élevée, ignorer
                                    continue
                                results[field] = temp_value
                            elif '.' in value:
                                results[field] = float(value)
                            else:
                                results[field] = int(value)
                            break  # On a trouvé une valeur, passer au champ suivant
                        except ValueError:
                            continue
                if field in results:
                    break  # Si on a déjà trouvé ce champ, passer au suivant
        
        return results
    
    def get_diabetes_array(self, image_path):
        """
        Extrait les données de diabète et les retourne dans le format demandé
        
        Args:
            image_path (str): Chemin vers l'image
            
        Returns:
            list: Liste de listes avec les valeurs dans l'ordre spécifié, ou liste vide si un champ est manquant
        """
        # Extraire les données avec plusieurs méthodes
        extracted_values = self.extract_with_multiple_methods(image_path)
        
        if self.debug:
            print("Valeurs extraites:")
            for field, value in extracted_values.items():
                print(f"  {field}: {value}")
        
        # Vérifier si toutes les valeurs ont été extraites
        result = []
        for field in self.fields:
            if field in extracted_values:
                result.append(extracted_values[field])
            else:
                if self.debug:
                    print(f"Champ manquant: {field}. Extraction annulée.")
                return []  # Retourner une liste vide si un champ est manquant
        
        return result  # Format final [val1, val2, ...]


# Exécution principale
if __name__ == "__main__":
    
        # Vérifier si un chemin d'image est fourni en argument
        if len(sys.argv) > 1:
            image_path = sys.argv[1]
        else:
            image_path = "Diabetes_Report_Amina_Tizi_page-0001.jpg"  # Chemin par défaut
        
        extractor = DiabetesDataExtractor(debug=True)
        diabetes_array = extractor.get_diabetes_array(image_path)
        
        print("\nTableau final de données de diabète:")
        print(diabetes_array)
        
        # Affichage formaté pour vérification
        print("\nVérification des valeurs extraites:")
        fields = ['Pregnancies', 'Glucose', 'BloodPressure', 'SkinThickness', 
                  'Insulin', 'BMI', 'DiabetesPedigreeFunction', 'Age']
        for i, field in enumerate(fields):
            if diabetes_array:  # Vérifier si la liste n'est pas vide
                print(f"{field}: {diabetes_array[i]}")
            else:
                print("Aucune donnée extraite. Vérifiez l'image ou la configuration OCR.")
                break