import pytesseract
import cv2
import numpy as np
from PIL import Image
import os
import re
import pandas as pd
import sys
import logging

# Configuration pour Windows - ajustez selon votre installation
pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
os.environ['TESSDATA_PREFIX'] = r'C:\Program Files\Tesseract-OCR\tessdata'

# Configuration du logger
logger = logging.getLogger("thyroid_extractor")

class ThyroidDataExtractor:
    def __init__(self, debug=True):
        """
        Initialise l'extracteur de données pour le rapport de maladie thyroïdienne
        
        Args:
            debug (bool): Si True, affiche des informations de débogage
        """
        self.debug = debug
        self.fields = [
            "age", "sex", "on thyroxine", "query on thyroxine", "on antithyroid medication",
            "sick", "pregnant", "thyroid surgery", "I131 treatment", "query hypothyroid",
            "query hyperthyroid", "lithium", "goitre", "tumor", "hypopituitary", "psych",
            "TSH measured", "TSH", "T3 measured", "T3", "TT4 measured", "TT4",
            "T4U measured", "T4U", "FTI measured", "FTI", "TBG measured", "TBG",
            "referral source"
        ]
        self.check_tesseract()
    
    def check_tesseract(self):
        """Vérifie si Tesseract est correctement installé"""
        try:
            version = pytesseract.get_tesseract_version()
            if self.debug:
                logger.info(f"✓ Tesseract OCR détecté (version {version})")
            return True
        except Exception as e:
            logger.error(f"✗ Erreur Tesseract: {e}")
            logger.error("Veuillez installer Tesseract OCR et configurer le chemin correctement.")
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
            
            if method == 'resize':
                scale_percent = 150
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
            
            processed = cv2.bilateralFilter(binary, 9, 75, 75)
            return processed
        except Exception as e:
            logger.error(f"Erreur de prétraitement: {e}")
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
            logger.error(f"Erreur OCR: {e}")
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
            custom_config = r'--oem 3 --psm 6 -c tessedit_char_whitelist="0123456789.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/ ."'
            df = pytesseract.image_to_data(img, config=custom_config, output_type=pytesseract.Output.DATAFRAME)
            
            if self.debug:
                logger.info("Données tabulaires extraites")
            
            return df
        except Exception as e:
            logger.error(f"Erreur extraction tableau: {e}")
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
            r'--oem 3 --psm 6',
            r'--oem 3 --psm 4',
            r'--oem 3 --psm 3',
            r'--oem 3 --psm 11 -c tessedit_char_whitelist="0123456789.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/ ."'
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
            logger.info(f"Nombre de textes extraits: {len(extracted_texts)}")
        
        # Définir des patterns regex pour les champs du rapport
        patterns = {
            'age': [r'Age\s*[:|=]?\s*(\d+)\s*(?:years)?'],
            'sex': [r'Sex\s*[:|=]?\s*(Female|Male|N/A)\s*', r'Gender\s*[:|=]?\s*(Female|Male|N/A)\s*'],
            'on thyroxine': [r'On\s*Thyroxine\s*[:|=]?\s*(Yes|No)\s*'],
            'thyroid surgery': [r'Thyroid\s*Surgery\s*[:|=]?\s*(Yes|No)\s*'],
            'TSH': [r'TSH\s*[:|=]?\s*(\d+\.?\d*)\s*(?:mIU/L)?'],
            'T3': [r'T3\s*[:|=]?\s*(\d+\.?\d*)\s*(?:ng/dL)?'],
            'TT4': [r'TT4\s*[:|=]?\s*(\d+\.?\d*)\s*(?:\μg/dL)?'],
            'T4U': [r'T4U\s*[:|=]?\s*(\d*\.?\d+)\s*'],
            'FTI': [r'FTI\s*[:|=]?\s*(\d+\.?\d*)\s*(?:\μg/dL)?'],
            'referral source': [r'Referral\s*Source\s*[:|=]?\s*(\w+)\s*']
        }
        
        # Extraire les champs présents
        for field in patterns:
            for pattern in patterns[field]:
                for text in extracted_texts:
                    match = re.search(pattern, text, re.IGNORECASE)
                    if match:
                        value = match.group(1).replace(',', '.')
                        try:
                            if field == 'age':
                                temp_value = int(value)
                                if temp_value < 0 or temp_value > 120:
                                    continue
                                results[field] = temp_value
                            elif field == 'sex':
                                if value.lower() == 'n/a':
                                    results[field] = None
                                else:
                                    results[field] = 0 if value.lower() == 'female' else 1
                            elif field in ['on thyroxine', 'thyroid surgery']:
                                results[field] = 1 if value.lower() == 'yes' else 0
                            elif field == 'referral source':
                                results[field] = value
                            else:
                                temp_value = float(value)
                                if field == 'TSH' and (temp_value < 0 or temp_value > 100):
                                    continue
                                elif field == 'T3' and (temp_value < 0 or temp_value > 10):
                                    continue
                                elif field == 'TT4' and (temp_value < 0 or temp_value > 500):
                                    continue
                                elif field == 'T4U' and (temp_value < 0 or temp_value > 5):
                                    continue
                                elif field == 'FTI' and (temp_value < 0 or temp_value > 500):
                                    continue
                                results[field] = temp_value
                            break
                        except ValueError:
                            continue
                if field in results:
                    break
            if field not in results and self.debug:
                logger.info(f"Échec de l'extraction pour le champ: {field}")
        
        # Ajouter les champs mesurés et manquants
        results['TSH measured'] = 1 if 'TSH' in results else 0
        results['T3 measured'] = 1 if 'T3' in results else 0
        results['TT4 measured'] = 1 if 'TT4' in results else 0
        results['T4U measured'] = 1 if 'T4U' in results else 0
        results['FTI measured'] = 1 if 'FTI' in results else 0
        results['TBG measured'] = 0  # TBG n'est pas dans le rapport
        results['TBG'] = None
        
        # Ajouter les champs manquants avec des valeurs par défaut
        default_values = {
            'on thyroxine': 0,
            'query on thyroxine': 0,
            'on antithyroid medication': 0,
            'sick': 0,
            'pregnant': 0,
            'I131 treatment': 0,
            'query hypothyroid': 0,
            'query hyperthyroid': 0,
            'lithium': 0,
            'goitre': 0,
            'tumor': 0,
            'hypopituitary': 0,
            'psych': 0
        }
        
        for field, default in default_values.items():
            if field not in results:
                results[field] = default
        
        # Ajouter None pour les champs restants manquants
        for field in self.fields:
            if field not in results:
                results[field] = None
        
        return results
    
    def get_thyroid_array(self, image_path):
        """
        Extrait les données de maladie thyroïdienne et les retourne dans le format demandé
        
        Args:
            image_path (str): Chemin vers l'image
            
        Returns:
            list: Liste avec les valeurs dans l'ordre spécifié
        """
        extracted_values = self.extract_with_multiple_methods(image_path)
        
        if self.debug:
            logger.info("Valeurs extraites:")
            for field, value in extracted_values.items():
                logger.info(f"  {field}: {value}")
        
        result = []
        for field in self.fields:
            result.append(extracted_values.get(field))
        
        # Convertir sex en string pour affichage
        sex_value = extracted_values.get('sex')
        sex_display = "Female" if sex_value == 0 else "Male" if sex_value == 1 else "N/A"
        if self.debug:
            logger.info(f"Sex converti: {sex_display}")
        
        return result

# Fonction d'extraction principale pour l'API
def extract_thyroid_data(image_path):
    """
    Fonction principale pour extraire les données thyroïdiennes d'une image
    
    Args:
        image_path (str): Chemin vers l'image à analyser
        
    Returns:
        dict: Données extraites avec les champs pertinents
    """
    try:
        extractor = ThyroidDataExtractor(debug=True)
        thyroid_array = extractor.get_thyroid_array(image_path)
        
        if not thyroid_array:
            logger.error("Aucune donnée thyroïdienne n'a pu être extraite de l'image")
            return None
        
        # Convertir la liste en dictionnaire pour plus de clarté
        result_dict = {}
        for i, field in enumerate(extractor.fields):
            result_dict[field] = thyroid_array[i]
        
        logger.info(f"Données thyroïdiennes extraites avec succès: {result_dict}")
        return result_dict
    
    except Exception as e:
        logger.error(f"Erreur lors de l'extraction des données thyroïdiennes: {e}")
        return None 