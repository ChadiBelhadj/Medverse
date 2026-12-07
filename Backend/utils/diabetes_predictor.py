import joblib
import numpy as np
import os
import logging
from config.settings import settings

# Configuration du logger
logger = logging.getLogger("diabetes_predictor")

# Chemin du modèle
MODEL_PATH = os.path.join(settings.data_dir, "diabets", "best_model_random_forest.joblib")

# Charger le modèle au démarrage
try:
    diabetes_model = joblib.load(MODEL_PATH)
    logger.info(f"Modèle de prédiction de diabète chargé depuis: {MODEL_PATH}")
    MODEL_LOADED = True
except Exception as e:
    logger.error(f"Erreur lors du chargement du modèle de diabète: {e}")
    diabetes_model = None
    MODEL_LOADED = False

def predict_diabetes(data):
    """
    Prédit si un patient est diabétique en utilisant le modèle Random Forest
    
    Args:
        data: Dict contenant les valeurs pour:
            - pregnancies: Nombre de grossesses
            - glucose: Niveau de glucose
            - blood_pressure: Pression artérielle
            - skin_thickness: Épaisseur de la peau
            - insulin: Niveau d'insuline
            - bmi: IMC (Body Mass Index)
            - diabetes_pedigree_function: Fonction de pédigrée de diabète
            - age: Âge du patient
            
    Returns:
        Dict contenant la prédiction et les détails
    """
    
    if not MODEL_LOADED:
        return {
            "success": False,
            "error": "Le modèle de prédiction de diabète n'a pas pu être chargé"
        }
    
    try:
        # Extraire les valeurs des paramètres
        pregnancies = float(data.get("pregnancies", 0))
        glucose = float(data.get("glucose", 0))
        blood_pressure = float(data.get("blood_pressure", 0))
        skin_thickness = float(data.get("skin_thickness", 0))
        insulin = float(data.get("insulin", 0))
        bmi = float(data.get("bmi", 0))
        diabetes_pedigree_function = float(data.get("diabetes_pedigree_function", 0))
        age = float(data.get("age", 0))
        
        # Créer le tableau d'entrée pour le modèle
        input_data = np.array([[
            pregnancies, glucose, blood_pressure, skin_thickness, 
            insulin, bmi, diabetes_pedigree_function, age
        ]])
        
        # Faire la prédiction
        prediction = diabetes_model.predict(input_data)
        probability = diabetes_model.predict_proba(input_data)[:, 1]  # Probabilité de diabète
        
        is_diabetic = bool(prediction[0] == 1)
        probability_value = float(probability[0])
        
        # Résultat
        return {
            "success": True,
            "is_diabetic": is_diabetic,
            "probability": probability_value,
            "risk_level": get_risk_level(probability_value),
            "input_data": {
                "pregnancies": pregnancies,
                "glucose": glucose,
                "blood_pressure": blood_pressure,
                "skin_thickness": skin_thickness,
                "insulin": insulin,
                "bmi": bmi,
                "diabetes_pedigree_function": diabetes_pedigree_function,
                "age": age
            }
        }
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction du diabète: {e}")
        return {
            "success": False,
            "error": str(e)
        }

def get_risk_level(probability):
    """
    Détermine le niveau de risque de diabète en fonction de la probabilité
    """
    if probability < 0.2:
        return "Faible"
    elif probability < 0.5:
        return "Modéré"
    elif probability < 0.8:
        return "Élevé"
    else:
        return "Très élevé"

def extract_diabetes_data_from_text(text):
    """
    Extrait les données relatives au diabète à partir du texte OCR
    
    Args:
        text: Texte extrait par OCR de l'image du rapport
        
    Returns:
        Dict contenant les données extraites ou None si échec
    """
    if not text:
        return None
        
    try:
        data = {}
        
        # Analyser le texte ligne par ligne pour extraire les informations
        lines = text.split('\n')
        
        for line in lines:
            line = line.strip()
            
            # Ignorer les lignes vides
            if not line:
                continue
                
            # Chercher les paires clé-valeur
            if "Pregnancies" in line and ":" in line:
                data["pregnancies"] = float(line.split(":")[-1].strip())
            elif "Age" in line and "years" in line.lower():
                age_text = line.lower().split("years")[0].strip()
                if ":" in age_text:
                    age_text = age_text.split(":")[-1].strip()
                else:
                    age_text = age_text.split("age")[-1].strip()
                data["age"] = float(age_text)
            elif "Glucose" in line and "mg/dL" in line:
                glucose_text = line.lower().split("mg/dl")[0].strip()
                if ":" in glucose_text:
                    glucose_text = glucose_text.split(":")[-1].strip()
                else:
                    glucose_text = glucose_text.split("glucose")[-1].strip()
                data["glucose"] = float(glucose_text)
            elif "Blood Pressure" in line or "BloodPressure" in line:
                bp_text = line.lower()
                if "mmhg" in bp_text:
                    bp_text = bp_text.split("mmhg")[0].strip()
                if ":" in bp_text:
                    bp_text = bp_text.split(":")[-1].strip()
                elif "pressure" in bp_text:
                    bp_text = bp_text.split("pressure")[-1].strip()
                data["blood_pressure"] = float(bp_text)
            elif "Skin Thickness" in line or "SkinThickness" in line:
                st_text = line.lower()
                if "mm" in st_text:
                    st_text = st_text.split("mm")[0].strip()
                if ":" in st_text:
                    st_text = st_text.split(":")[-1].strip()
                elif "thickness" in st_text:
                    st_text = st_text.split("thickness")[-1].strip()
                data["skin_thickness"] = float(st_text)
            elif "Insulin" in line and "µU/mL" in line:
                insulin_text = line.lower().split("µu/ml")[0].strip()
                if ":" in insulin_text:
                    insulin_text = insulin_text.split(":")[-1].strip()
                else:
                    insulin_text = insulin_text.split("insulin")[-1].strip()
                data["insulin"] = float(insulin_text)
            elif "BMI" in line and "kg/m²" in line:
                bmi_text = line.lower().split("kg/m")[0].strip()
                if ":" in bmi_text:
                    bmi_text = bmi_text.split(":")[-1].strip()
                else:
                    bmi_text = bmi_text.split("bmi")[-1].strip()
                data["bmi"] = float(bmi_text)
            elif "Diabetes Pedigree Function" in line or "DiabetesPedigreeFunction" in line:
                dpf_text = line.lower()
                if ":" in dpf_text:
                    dpf_text = dpf_text.split(":")[-1].strip()
                elif "function" in dpf_text:
                    dpf_text = dpf_text.split("function")[-1].strip()
                data["diabetes_pedigree_function"] = float(dpf_text)
                
        # Vérifier si on a extrait toutes les données nécessaires
        required_fields = ["pregnancies", "glucose", "blood_pressure", "skin_thickness", 
                           "insulin", "bmi", "diabetes_pedigree_function", "age"]
        
        # Si certains champs sont manquants, compléter avec des valeurs par défaut
        # basées sur les moyennes de la population
        default_values = {
            "pregnancies": 0,
            "glucose": 120,
            "blood_pressure": 70,
            "skin_thickness": 23,
            "insulin": 80,
            "bmi": 32,
            "diabetes_pedigree_function": 0.5,
            "age": 30
        }
        
        for field in required_fields:
            if field not in data:
                data[field] = default_values[field]
                logger.warning(f"Champ {field} non trouvé dans le texte OCR, utilisation de la valeur par défaut: {default_values[field]}")
        
        return data
        
    except Exception as e:
        logger.error(f"Erreur lors de l'extraction des données de diabète: {e}")
        return None 