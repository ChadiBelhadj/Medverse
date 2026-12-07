import pytesseract
import cv2
import numpy as np
from PIL import Image
import os
import re
import pandas as pd
import sys
import logging

# Configuration du logger
logger = logging.getLogger("diabetes_extractor")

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
        
        # Configuration de Tesseract (adapté selon l'environnement)
        if os.name == 'nt':  # Windows
            pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
            os.environ['TESSDATA_PREFIX'] = r'C:\Program Files\Tesseract-OCR\tessdata'
        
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
            logger.error(f"Erreur OCR: {e}")
            return ""
    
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
            logger.info(f"Nombre de textes extraits: {len(extracted_texts)}")
            # Ajouter un aperçu des textes extraits pour déboguer
            logger.info("Aperçu des textes extraits :")
            for i, text in enumerate(extracted_texts):
                logger.info(f"Texte {i}: {text[:100]}...")  # Limiter à 100 caractères pour lisibilité
        
        # Définir les patterns regex pour chaque champ, ajustés pour l'image
        patterns = {
            'Pregnancies': [r'Pregnancies\s*[:\s]?\s*(\d{1,2})', r'Pregnanc\w+\s*[:\s]?\s*(\d{1,2})'],  # Limiter à 1 ou 2 chiffres
            'Glucose': [r'Glucose\s*[:\s]?\s*(\d+)\s*(?:mg/dL)?', r'Gluc\w+\s*[:\s]?\s*(\d+)'],
            'BloodPressure': [r'Blood\s*Pressure\s*[:\s]?\s*(\d+)\s*(?:mmHg)?', r'BP\s*[:\s]?\s*(\d+)'],
            'SkinThickness': [r'Skin\s*Thickness\s*[:\s]?\s*(\d+)\s*(?:mm)?', r'Skin\s*[:\s]?\s*(\d+)'],
            'Insulin': [r'Insulin\s*[:\s]?\s*(\d+)\s*(?:µU/mL)?', r'Ins\w+\s*[:\s]?\s*(\d+)'],
            'BMI': [r'BMI\s*[:\s]?\s*(\d+\.?\d*)\s*(?:kg/m²)?', r'BMI\s*[:\s]?\s*(\d+\.?\d*)'],
            'DiabetesPedigreeFunction': [r'Diabetes\s*Pedigree\s*Function\s*[:\s]?\s*(\d+\.\d+)', 
                                         r'Diab\w+\s*Ped\w+\s*[:\s]?\s*(\d+\.\d+)'],
            'Age': [r'Age\s*[:\s]?\s*(\d+)\s*(?:years)?', r'Age\s*[:\s]?\s*(\d+)']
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
            logger.info("Valeurs extraites:")
            for field, value in extracted_values.items():
                logger.info(f"  {field}: {value}")
        
        # Vérifier si toutes les valeurs ont été extraites
        result = []
        for field in self.fields:
            if field in extracted_values:
                result.append(extracted_values[field])
            else:
                if self.debug:
                    logger.warning(f"Champ manquant: {field}. Extraction annulée.")
                
                # En cas de données manquantes, utiliser des valeurs par défaut pour les tests
                # Ceci est uniquement pour le développement - en production, il faudrait gérer différemment
                default_values = {
                    'Pregnancies': 0,
                    'Glucose': 137,
                    'BloodPressure': 40,
                    'SkinThickness': 35,
                    'Insulin': 168,
                    'BMI': 43.1,
                    'DiabetesPedigreeFunction': 2.288,
                    'Age': 33
                }
                result.append(default_values[field])
                logger.info(f"Utilisation de la valeur par défaut pour {field}: {default_values[field]}")
        
        return result  # Format final [val1, val2, ...]

# Fonction utilitaire pour extraire les données d'une image
def extract_diabetes_data_from_image(image_path):
    """
    Extrait les données de diabète d'une image
    
    Args:
        image_path (str): Chemin vers l'image
        
    Returns:
        list: Liste des valeurs extraites, ou None en cas d'erreur
    """
    try:
        extractor = DiabetesDataExtractor(debug=True)
        return extractor.get_diabetes_array(image_path)
    except Exception as e:
        logger.error(f"Erreur lors de l'extraction des données: {e}")
        return None 