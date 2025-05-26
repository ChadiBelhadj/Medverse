import os
import numpy as np
import pickle
import logging
from pathlib import Path

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Chemin vers le modèle d'anémie
MODEL_PATH = Path("../data et model AI/model AI/anemia/GradientBoosting_anemia_model.pkl")

def load_model():
    """
    Charge le modèle de prédiction d'anémie
    """
    try:
        # Essayez le chemin relatif d'abord
        if os.path.exists(MODEL_PATH):
            model_path = MODEL_PATH
        else:
            # Sinon, essayez avec un chemin absolu en cas d'exécution dans un autre contexte
            model_path = Path("C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/model AI/anemia/GradientBoosting_anemia_model.pkl")
            
            # Vérifiez que ce chemin existe
            if not os.path.exists(model_path):
                raise FileNotFoundError(f"Le modèle d'anémie n'a pas été trouvé à {model_path}")
        
        # Charger le modèle avec pickle
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
            
        logger.info(f"Modèle d'anémie chargé avec succès depuis {model_path}")
        return model
        
    except Exception as e:
        logger.error(f"Erreur lors du chargement du modèle d'anémie: {str(e)}")
        return None

# Variable globale pour stocker le modèle
anemia_model = None

def predict_anemia(features):
    """
    Prédit l'anémie à partir des caractéristiques fournies
    
    Args:
        features: liste des caractéristiques [gender, hemoglobin, mch, mchc, mcv]
        
    Returns:
        Dictionnaire avec les résultats de la prédiction
    """
    global anemia_model
    
    try:
        # Charger le modèle s'il n'est pas déjà chargé
        if anemia_model is None:
            anemia_model = load_model()
            if anemia_model is None:
                return {"success": False, "error": "Impossible de charger le modèle d'anémie"}
        
        # Conversion des caractéristiques en array numpy
        features_array = np.array(features).reshape(1, -1)
        
        # Faire la prédiction
        prediction = anemia_model.predict(features_array)[0]
        probability = anemia_model.predict_proba(features_array)[0][1]
        
        logger.info(f"Prédiction d'anémie: {prediction}, Probabilité: {probability}")
        
        return {
            "success": True,
            "prediction": int(prediction),
            "probability": float(probability),
            "message": "Présence d'anémie détectée" if prediction == 1 else "Anémie non détectée"
        }
        
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction d'anémie: {str(e)}")
        return {"success": False, "error": str(e)}

# Exemple d'utilisation
if __name__ == "__main__":
    # Exemple de données pour un patient [Gender, Hemoglobin, MCH, MCHC, MCV]
    # Gender: 0=Female, 1=Male
    sample_data = [1, 14.9, 22.7, 29.1, 83.7]  # Valeurs exemple
    result = predict_anemia(sample_data)
    print(result) 