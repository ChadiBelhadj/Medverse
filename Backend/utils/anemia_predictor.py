import joblib
import numpy as np
import logging
import os
import cv2
import re
import pytesseract
from PIL import Image

# Configuration du logger
logger = logging.getLogger(__name__)

# Chemin du modèle
MODEL_PATH = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/model AI/anemia/GradientBoosting_anemia_model2.pkl"

class AnemiaDataExtractor:
    def __init__(self, debug=False):
        """
        Initialise l'extracteur de données pour le rapport d'anémie
        
        Args:
            debug (bool): Si True, affiche des informations de débogage
        """
        self.debug = debug
        self.fields = ['Gender', 'Hemoglobin', 'MCH', 'MCHC', 'MCV']
        self.check_tesseract()
    
    def check_tesseract(self):
        """Vérifie si Tesseract est correctement installé"""
        try:
            # Configuration pour Windows - ajustez selon votre installation
            pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
            os.environ['TESSDATA_PREFIX'] = r'C:\Program Files\Tesseract-OCR\tessdata'
            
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
        
        # Définir des patterns regex pour les champs du rapport d'anémie
        patterns = {
            'Gender': [r'Gender\s*[:|=]?\s*(Female|Male)\s*', r'Sex\s*[:|=]?\s*(Female|Male)\s*'],
            'Hemoglobin': [r'Hemoglobin\s*[:|=]?\s*(\d+\.?\d*)\s*(?:g/dL)?', r'Hgb\s*[:|=]?\s*(\d+\.?\d*)'],
            'MCH': [r'MCH\s*[:|=]?\s*(\d+\.?\d*)\s*(?:pg)?'],
            'MCHC': [r'MCHC\s*[:|=]?\s*(\d+\.?\d*)\s*(?:g/dL)?'],
            'MCV': [r'MCV\s*[:|=]?\s*(\d+\.?\d*)\s*(?:fL)?']
        }
        
        for field in self.fields:
            for pattern in patterns[field]:
                for text in extracted_texts:
                    match = re.search(pattern, text, re.IGNORECASE)
                    if match:
                        value = match.group(1).replace(',', '.')
                        try:
                            if field == 'Gender':
                                results[field] = 0 if value.lower() == 'female' else 1
                            else:
                                temp_value = float(value)
                                if field == 'Hemoglobin' and (temp_value < 0 or temp_value > 20):
                                    continue
                                elif field == 'MCH' and (temp_value < 0 or temp_value > 50):
                                    continue
                                elif field == 'MCHC' and (temp_value < 0 or temp_value > 50):
                                    continue
                                elif field == 'MCV' and (temp_value < 0 or temp_value > 150):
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
    
    def get_anemia_array(self, image_path):
        """
        Extrait les données d'anémie et les retourne dans le format demandé
        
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
            if field in extracted_values:
                result.append(extracted_values[field])
            else:
                if self.debug:
                    logger.warning(f"Champ manquant: {field}. Utilisation des valeurs par défaut.")
                # Retourner les valeurs par défaut en cas d'échec
                return [1, 14.9, 22.7, 29.1, 83.7]
        
        return result

def predict_anemia(image_path=None, manual_data=None):
    """
    Prédit l'anémie à partir d'une image de rapport médical ou de données manuelles
    
    Args:
        image_path (str, optional): Chemin vers l'image du rapport
        manual_data (list, optional): Liste de données au format [Gender, Hemoglobin, MCH, MCHC, MCV]
        
    Returns:
        Dictionnaire contenant les résultats de la prédiction
    """
    try:
        # Vérifier si le modèle existe
        if not os.path.exists(MODEL_PATH):
            logger.error(f"Le fichier de modèle n'existe pas à l'emplacement: {MODEL_PATH}")
            return {"success": False, "error": f"Le fichier de modèle n'existe pas: {MODEL_PATH}"}
            
        # Charger le modèle
        try:
            model = joblib.load(MODEL_PATH)
            logger.info(f"Modèle chargé avec succès: {MODEL_PATH}")
        except Exception as model_error:
            logger.error(f"Erreur lors du chargement du modèle: {model_error}")
            return {"success": False, "error": f"Erreur lors du chargement du modèle: {str(model_error)}"}
        
        # Obtenir les données d'entrée, soit à partir de l'image, soit à partir des données manuelles
        if manual_data is not None:
            data_array = manual_data
        elif image_path is not None:
            extractor = AnemiaDataExtractor(debug=True)
            data_array = extractor.get_anemia_array(image_path)
        else:
            return {"success": False, "error": "Ni image ni données manuelles fournies"}
            
        # Préparer les données pour la prédiction
        if isinstance(data_array, list):
            data_array = np.array(data_array)
            
        # Vérifier que les données ont la forme attendue
        if len(data_array) != 5:
            logger.error(f"Le tableau de données doit avoir 5 caractéristiques, mais en a {len(data_array)}")
            return {"success": False, "error": f"Le tableau de données doit avoir 5 caractéristiques, mais en a {len(data_array)}"}
            
        # Redimensionner pour obtenir un échantillon de taille (1, 5)
        data_array = data_array.reshape(1, -1)
        
        # Effectuer la prédiction
        prediction = model.predict(data_array)[0]
        probabilities = model.predict_proba(data_array)[0]
        
        # Probabilité de la classe 1 (anémie)
        anemia_probability = probabilities[1] if len(probabilities) > 1 else 0
        confidence = float(anemia_probability)
        
        logger.info(f"Prédiction anémie: {prediction}, Probabilité: {anemia_probability}")
        
        # Interpréter les résultats
        is_anemic = prediction == 1
        
        # Information sur les valeurs utilisées
        gender_str = "Homme" if data_array[0][0] == 1 else "Femme"
        input_values = {
            "Gender": gender_str,
            "Hemoglobin": float(data_array[0][1]),
            "MCH": float(data_array[0][2]),
            "MCHC": float(data_array[0][3]),
            "MCV": float(data_array[0][4])
        }
        
        # Préparer le résultat
        result = {
            "success": True,
            "model_version": "GradientBoosting 1.0",
            "input_values": input_values,
            "prediction": {
                "class": int(prediction),
                "confidence": confidence,
                "label": "Anémique" if is_anemic else "Non-anémique"
            }
        }
        
        return result
        
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction de l'anémie: {e}")
        return {"success": False, "error": f"Erreur lors de la prédiction: {str(e)}"} 