import joblib
import numpy as np
import logging
import os

# Configuration du logger
logger = logging.getLogger(__name__)

# Chemin du modèle
MODEL_PATH = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/data/diabets/best_model_random_forest.joblib"

def predict_diabetes(data_array):
    """
    Prédit le diabète à partir d'un tableau de données d'entrée
    
    Args:
        data_array: Tableau numpy ou liste de 8 caractéristiques [Pregnancies, Glucose, BloodPressure, SkinThickness, Insulin, BMI, DiabetesPedigreeFunction, Age]
        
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
            
        # Préparer les données pour la prédiction
        if isinstance(data_array, list):
            data_array = np.array(data_array)
            
        # Vérifier que les données ont la forme attendue
        if len(data_array) != 8:
            logger.error(f"Le tableau de données doit avoir 8 caractéristiques, mais en a {len(data_array)}")
            return {"success": False, "error": f"Le tableau de données doit avoir 8 caractéristiques, mais en a {len(data_array)}"}
            
        # Redimensionner pour obtenir un échantillon de taille (1, 8)
        data_array = data_array.reshape(1, -1)
        
        # Effectuer la prédiction
        prediction = model.predict(data_array)[0]
        probabilities = model.predict_proba(data_array)[0]
        
        # Probabilité de la classe 1 (diabète)
        diabetes_probability = probabilities[1] if len(probabilities) > 1 else 0
        confidence = float(diabetes_probability)
        
        logger.info(f"Prédiction: {prediction}, Probabilité: {diabetes_probability}")
        
        # Préparer le résultat
        result = {
            "success": True,
            "model_version": "RandomForest 1.0",
            "prediction": {
                "class": int(prediction),
                "confidence": confidence,
                "label": "Diabète" if prediction == 1 else "Non-diabétique"
            }
        }
        
        return result
        
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction du diabète: {e}")
        return {"success": False, "error": f"Erreur lors de la prédiction: {str(e)}"} 