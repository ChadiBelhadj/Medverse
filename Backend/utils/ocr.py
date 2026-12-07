import pytesseract
from PIL import Image
import os
import logging
from typing import Optional, Dict, Any
import tempfile
from io import BytesIO

# Configuration du logger
logger = logging.getLogger("ocr")

# Configuration OCR
try:
    # Chemin de l'exécutable Tesseract (Windows)
    if os.name == 'nt' and os.path.exists(r'C:\Program Files\Tesseract-OCR\tesseract.exe'):
        pytesseract.pytesseract.tesseract_cmd = r'C:\Program Files\Tesseract-OCR\tesseract.exe'
except Exception as e:
    logger.warning(f"Impossible de configurer le chemin vers Tesseract OCR: {e}")

def extract_text_from_image(image_path: str) -> Optional[str]:
    """
    Extrait le texte d'une image médicale en utilisant OCR
    
    Args:
        image_path: Chemin vers l'image
        
    Returns:
        Texte extrait ou None en cas d'erreur
    """
    try:
        logger.info(f"Extraction de texte de l'image: {image_path}")
        
        # Ouvrir l'image avec PIL
        img = Image.open(image_path)
        
        # Prétraitement de l'image (conversion en niveaux de gris)
        img = img.convert('L')
        
        # Extraction du texte avec Tesseract OCR
        custom_config = r'--oem 3 --psm 6'  # Mode de segmentation optimisé pour texte médical
        text = pytesseract.image_to_string(img, config=custom_config)
        
        if text.strip():
            logger.info(f"Texte extrait avec succès: {len(text)} caractères")
            return text.strip()
        else:
            logger.info("Aucun texte détecté dans l'image")
            return None
    except Exception as e:
        logger.error(f"Erreur lors de l'extraction OCR: {e}")
        return None

def extract_text_from_bytes(image_bytes: bytes) -> Optional[str]:
    """
    Extrait le texte à partir des données binaires d'une image
    
    Args:
        image_bytes: Données binaires de l'image
        
    Returns:
        Texte extrait ou None en cas d'erreur
    """
    try:
        # Créer une image à partir des bytes
        with BytesIO(image_bytes) as stream:
            img = Image.open(stream)
            img = img.convert('L')  # Conversion en niveaux de gris
            
            # Extraction du texte
            custom_config = r'--oem 3 --psm 6'
            text = pytesseract.image_to_string(img, config=custom_config)
            
            if text.strip():
                logger.info(f"Texte extrait avec succès: {len(text)} caractères")
                return text.strip()
            else:
                logger.info("Aucun texte détecté dans l'image")
                return None
    except Exception as e:
        logger.error(f"Erreur lors de l'extraction OCR: {e}")
        return None 