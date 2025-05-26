import logging
import pytesseract
import cv2
import numpy as np
from PIL import Image
import os
import re
import pandas as pd
import sys

# Configuration du logger
logger = logging.getLogger("liver_extractor")

# Configuration pour Windows - ajustez selon votre installation
if os.name == 'nt':  # Windows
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
            custom_config = r'--oem 3 --psm 6 -c tessedit_char_whitelist="0123456789.ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz/ "'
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
            logger.info(f"Nombre de textes extraits: {len(extracted_texts)}")
        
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
                logger.warning(f"Échec de l'extraction pour le champ: {field}")
        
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
            logger.info("Valeurs extraites:")
            for field, value in extracted_values.items():
                logger.info(f"  {field}: {value}")
        
        result = []
        for field in self.fields:
            if field in extracted_values:
                result.append(extracted_values[field])
            else:
                if self.debug:
                    logger.warning(f"Champ manquant: {field}. Extraction annulée.")
                return []
        
        return result

def extract_liver_data_from_image(image_path):
    """
    Extrait les données des tests hépatiques à partir d'une image de rapport médical
    
    Args:
        image_path: Chemin vers l'image du rapport médical
        
    Returns:
        Dictionnaire contenant les données extraites des tests hépatiques
    """
    try:
        # Initialiser le dictionnaire de résultats avec des valeurs par défaut
        liver_data = {
            "total_bilirubin": 1.0,
            "direct_bilirubin": 0.3,
            "alkaline_phosphotase": 290,
            "alamine_aminotransferase": 80,
            "aspartate_aminotransferase": 75,
            "total_protiens": 6.8,
            "albumin": 3.5,
            "albumin_globulin_ratio": 1.0
        }
        
        # Utiliser la classe LiverDataExtractor pour l'extraction OCR
        extractor = LiverDataExtractor(debug=True)
        extracted_values = extractor.extract_with_multiple_methods(image_path)
        
        # Convertir les noms de champs
        field_mapping = {
            'Total Bilirubin': 'total_bilirubin',
            'Direct Bilirubin': 'direct_bilirubin',
            'Alkaline Phosphatase': 'alkaline_phosphotase',
            'SGPT (ALT)': 'alamine_aminotransferase',
            'SGOT (AST)': 'aspartate_aminotransferase',
            'Total Proteins': 'total_protiens',
            'Albumin': 'albumin',
            'A/G Ratio': 'albumin_globulin_ratio'
        }
        
        # Mettre à jour le dictionnaire avec les valeurs extraites
        for field, api_field in field_mapping.items():
            if field in extracted_values:
                liver_data[api_field] = extracted_values[field]
        
        logger.info(f"Données hépatiques extraites: {liver_data}")
        return liver_data
        
    except Exception as e:
        logger.error(f"Erreur lors de l'extraction des données hépatiques: {e}")
        return {} 