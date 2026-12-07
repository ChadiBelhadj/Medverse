import os
import numpy as np
import pandas as pd
import pickle
import logging
from pathlib import Path

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Chemin vers le modèle d'anémie
MODEL_PATH = "models/GradientBoosting_anemia_model.pkl"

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
            with open(MODEL_PATH, 'rb') as f:
                model = pickle.load(f)
            logger.info(f"Modèle chargé avec succès: {MODEL_PATH}")
        except Exception as model_error:
            logger.error(f"Erreur lors du chargement du modèle: {model_error}")
            return {"success": False, "error": f"Erreur lors du chargement du modèle: {str(model_error)}"}
        
        # Si image_path est fourni, extraire les données (simulation)
        if image_path is not None:
            # Simuler l'extraction de données d'une image
            logger.info(f"Extraction des données depuis l'image: {image_path}")
            # Utiliser des valeurs par défaut pour la démonstration
            data_array = [1, 14.9, 22.7, 29.1, 83.7]  # [Gender, Hemoglobin, MCH, MCHC, MCV]
        elif manual_data is not None:
            data_array = manual_data
        else:
            return {"success": False, "error": "Ni image ni données manuelles fournies"}
            
        # Préparer les données pour la prédiction
        data_array = np.array(data_array).reshape(1, -1)
        
        # Effectuer la prédiction
        prediction = model.predict(data_array)[0]
        
        # Calculer la probabilité
        try:
            probability = model.predict_proba(data_array)[0][1]
        except:
            # Si predict_proba n'est pas disponible, utiliser une valeur par défaut
            probability = float(prediction)
        
        logger.info(f"Prédiction anémie: {prediction}, Probabilité: {probability}")
        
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
            "prediction": int(prediction),
            "probability": float(probability),
            "message": "Présence d'anémie détectée" if prediction == 1 else "Anémie non détectée"
        }
        
        return result
        
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction d'anémie: {str(e)}")
        return {"success": False, "error": str(e)} 