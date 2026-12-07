import os
import joblib
import numpy as np
import pandas as pd
import logging
from typing import Dict, Any, List, Union, Optional
from sklearn.preprocessing import LabelEncoder

# Configuration du logger
logger = logging.getLogger("heart_failure_predictor")

# Chemin vers le modèle d'insuffisance cardiaque
HEART_FAILURE_MODEL_PATH = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/model AI/heart failure/Logistic_Regression_heart_failure_model.pkl"

def load_heart_failure_model():
    """
    Charge le modèle d'insuffisance cardiaque
    
    Returns:
        object: Modèle chargé ou None en cas d'erreur
    """
    try:
        if not os.path.exists(HEART_FAILURE_MODEL_PATH):
            logger.error(f"Erreur: Le modèle n'existe pas à l'emplacement {HEART_FAILURE_MODEL_PATH}")
            return None
        
        model = joblib.load(HEART_FAILURE_MODEL_PATH)
        logger.info("Modèle d'insuffisance cardiaque chargé avec succès")
        return model
    except Exception as e:
        logger.error(f"Erreur lors du chargement du modèle d'insuffisance cardiaque: {e}")
        return None

def predict_heart_failure(input_data: List[Any]) -> Dict[str, Any]:
    """
    Prédit le risque d'insuffisance cardiaque à partir des données d'entrée
    
    Args:
        input_data: Liste de données dans l'ordre [Age, Sex, ChestPainType, Cholesterol, 
                    FastingBS, MaxHR, ExerciseAngina, Oldpeak, ST_Slope]
    
    Returns:
        Dict: Résultats de la prédiction avec probabilités et informations
    """
    try:
        # Vérifier si les données d'entrée sont valides
        if not input_data or len(input_data) != 9:
            return {
                "success": False,
                "error": f"Données d'entrée incorrectes. Attendu: 9 valeurs, reçu: {len(input_data)}"
            }
        
        # Charger le modèle
        model = load_heart_failure_model()
        if model is None:
            return {
                "success": False,
                "error": "Impossible de charger le modèle d'insuffisance cardiaque"
            }
        
        # Convertir en array numpy et faire la prédiction
        input_array = np.array(input_data).reshape(1, -1)
        prediction_class = model.predict(input_array)[0]
        prediction_proba = model.predict_proba(input_array)[0]
        
        # Calculer un score de risque (probabilité de la classe positive)
        risk_score = prediction_proba[1] if prediction_class == 1 else prediction_proba[0]
        risk_percentage = round(risk_score * 100, 2)
        
        # Afficher un résumé détaillé dans le terminal
        print("\n===== RÉSULTATS DE LA PRÉDICTION D'INSUFFISANCE CARDIAQUE =====")
        print(f"Prédiction du modèle : {prediction_class} {'(Présence de maladie)' if prediction_class == 1 else '(Absence de maladie)'}")
        print(f"Probabilité d'absence de maladie (classe 0) : {round(prediction_proba[0] * 100, 2)}%")
        print(f"Probabilité de présence de maladie (classe 1) : {round(prediction_proba[1] * 100, 2)}%")
        print(f"Score de risque : {risk_percentage}%")
        print(f"Age du patient : {input_data[0]} ans")
        
        # Afficher les facteurs de risque spécifiques
        risk_factors = []
        if input_data[0] > 65:
            risk_factors.append("Âge avancé (>65 ans)")
        if input_data[4] == 1:
            risk_factors.append("Glycémie à jeun élevée")
        if input_data[6] == 1:
            risk_factors.append("Angine pendant l'exercice")
        if input_data[7] > 1.5:
            risk_factors.append("Dépression ST significative")
            
        if risk_factors:
            print("\nFacteurs de risque détectés:")
            for factor in risk_factors:
                print(f"- {factor}")
        
        print("=============================================================\n")
        
        # Préparer la réponse
        result = {
            "success": True,
            "model_version": "1.0",
            "prediction": {
                "class": int(prediction_class),
                "label": "Insuffisance cardiaque positive" if prediction_class == 1 else "Pas d'insuffisance cardiaque",
                "confidence": float(risk_score),
                "risk_percentage": risk_percentage
            },
            "input_values": {
                "Age": input_data[0],
                "Sex": input_data[1],
                "ChestPainType": input_data[2],
                "Cholesterol": input_data[3],
                "FastingBS": input_data[4],
                "MaxHR": input_data[5],
                "ExerciseAngina": input_data[6],
                "Oldpeak": input_data[7],
                "ST_Slope": input_data[8]
            }
        }
        
        # Générer un message de diagnostic simplifié
        if prediction_class == 1:
            severity = "élevé" if risk_percentage > 75 else "modéré"
            result["message"] = f"Risque {severity} d'insuffisance cardiaque détecté ({risk_percentage}%)."
            result["diagnosis"] = "Insuffisance cardiaque probable"
            
            # Recommandations pour les cas positifs
            result["recommendations"] = [
                "Consultez un cardiologue dès que possible",
                "Limitez l'activité physique intense",
                "Suivez un régime pauvre en sodium",
                "Surveillez votre pression artérielle régulièrement",
                "Prenez vos médicaments tels que prescrits"
            ]
        else:
            result["message"] = f"Faible risque d'insuffisance cardiaque ({risk_percentage}%)."
            result["diagnosis"] = "Pas d'insuffisance cardiaque détectée"
            
            # Recommandations pour les cas négatifs
            result["recommendations"] = [
                "Maintenez une activité physique régulière",
                "Continuez une alimentation équilibrée",
                "Effectuez des contrôles cardiaques annuels",
                "Évitez le tabac et limitez l'alcool"
            ]
        
        # Analyser les facteurs de risque spécifiques
        risk_factors = analyze_risk_factors(input_data)
        result["findings"] = risk_factors
        
        return result
        
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction d'insuffisance cardiaque: {e}")
        return {
            "success": False,
            "error": f"Erreur lors de la prédiction: {str(e)}"
        }

def analyze_risk_factors(input_data: List[Any]) -> Dict[str, Any]:
    """
    Analyse les facteurs de risque spécifiques dans les données d'entrée
    
    Args:
        input_data: Données d'entrée formatées
        
    Returns:
        Dict: Facteurs de risque et leur analyse
    """
    risk_factors = {}
    
    # Décompresser les données
    age, sex, chest_pain_type, cholesterol, fasting_bs, max_hr, exercise_angina, oldpeak, st_slope = input_data
    
    # Analyse de l'âge
    if age > 65:
        risk_factors["Âge"] = {"value": f"{age} ans", "status": "risque élevé", "note": "L'âge avancé est un facteur de risque majeur"}
    elif age > 45:
        risk_factors["Âge"] = {"value": f"{age} ans", "status": "risque modéré", "note": "Risque accru à partir de 45 ans"}
    else:
        risk_factors["Âge"] = {"value": f"{age} ans", "status": "normal", "note": "Facteur de risque faible"}
    
    # Analyse du sexe (en supposant que 0=Femme, 1=Homme après encodage)
    sex_label = "Masculin" if sex == 1 else "Féminin"
    risk_factors["Sexe"] = {"value": sex_label, "status": "information", "note": "Les hommes ont généralement un risque plus élevé"}
    
    # Analyse du type de douleur thoracique
    pain_types = {0: "ASY (Asymptomatique)", 1: "ATA (Angine Typique)", 2: "NAP (Angine Atypique)", 3: "TA (Douleur Non-Angineuse)"}
    pain_status = {0: "préoccupant", 1: "à surveiller", 2: "à surveiller", 3: "normal"}
    pain_note = {
        0: "L'absence de symptômes peut masquer un problème sous-jacent",
        1: "La douleur angineuse typique peut indiquer une maladie coronarienne",
        2: "L'angine atypique présente un risque modéré",
        3: "Probablement d'origine non cardiaque"
    }
    
    try:
        chest_pain_int = int(chest_pain_type)
        chest_pain_label = pain_types.get(chest_pain_int, f"Type {chest_pain_type}")
        risk_factors["Type de douleur thoracique"] = {
            "value": chest_pain_label,
            "status": pain_status.get(chest_pain_int, "à surveiller"),
            "note": pain_note.get(chest_pain_int, "Consultez un médecin pour évaluation")
        }
    except (ValueError, TypeError):
        # Si chest_pain_type n'est pas numérique, utiliser la valeur brute
        risk_factors["Type de douleur thoracique"] = {
            "value": str(chest_pain_type),
            "status": "à évaluer",
            "note": "Consultez un médecin pour évaluation"
        }
    
    # Analyse du cholestérol
    if cholesterol > 240:
        risk_factors["Cholestérol"] = {"value": f"{cholesterol} mg/dL", "status": "élevé", "note": "Niveau de cholestérol élevé, risque cardiovasculaire accru"}
    elif cholesterol > 200:
        risk_factors["Cholestérol"] = {"value": f"{cholesterol} mg/dL", "status": "limite", "note": "Niveau de cholestérol à la limite supérieure"}
    elif cholesterol < 130:
        risk_factors["Cholestérol"] = {"value": f"{cholesterol} mg/dL", "status": "anormal", "note": "Niveau de cholestérol anormalement bas, à vérifier"}
    else:
        risk_factors["Cholestérol"] = {"value": f"{cholesterol} mg/dL", "status": "normal", "note": "Niveau de cholestérol dans les normes"}
    
    # Analyse du sucre sanguin à jeun
    fbs_value = "Élevé (>120 mg/dL)" if fasting_bs == 1 else "Normal (<120 mg/dL)"
    fbs_status = "préoccupant" if fasting_bs == 1 else "normal"
    fbs_note = "Le diabète augmente le risque d'insuffisance cardiaque" if fasting_bs == 1 else "Glycémie normale"
    
    risk_factors["Glycémie à jeun"] = {"value": fbs_value, "status": fbs_status, "note": fbs_note}
    
    # Analyse de la fréquence cardiaque maximale
    predicted_max_hr = 220 - age  # Formule standard pour estimer la FC max selon l'âge
    hr_percentage = (max_hr / predicted_max_hr) * 100 if predicted_max_hr > 0 else 0
    
    if max_hr < 100:
        risk_factors["Fréquence cardiaque max"] = {"value": f"{max_hr} bpm", "status": "basse", "note": "FC maximale anormalement basse, possible bradycardie"}
    elif hr_percentage < 70:
        risk_factors["Fréquence cardiaque max"] = {"value": f"{max_hr} bpm", "status": "sous-optimale", "note": f"FC maximale à {round(hr_percentage)}% de la valeur prédite ({predicted_max_hr} bpm)"}
    elif hr_percentage > 95:
        risk_factors["Fréquence cardiaque max"] = {"value": f"{max_hr} bpm", "status": "élevée", "note": f"FC maximale proche ou supérieure à la valeur prédite ({predicted_max_hr} bpm)"}
    else:
        risk_factors["Fréquence cardiaque max"] = {"value": f"{max_hr} bpm", "status": "normale", "note": f"FC maximale à {round(hr_percentage)}% de la valeur prédite"}
    
    # Analyse de l'angine pendant l'exercice
    angina_value = "Présente" if exercise_angina == 1 else "Absente"
    angina_status = "préoccupant" if exercise_angina == 1 else "normal"
    angina_note = "La douleur pendant l'exercice est un indicateur important de maladie coronarienne" if exercise_angina == 1 else "Absence de douleur à l'effort, bon signe"
    
    risk_factors["Angine à l'effort"] = {"value": angina_value, "status": angina_status, "note": angina_note}
    
    # Analyse de la dépression ST (Oldpeak)
    if oldpeak >= 2.0:
        risk_factors["Dépression ST (Oldpeak)"] = {"value": str(oldpeak), "status": "très préoccupant", "note": "Dépression ST sévère, forte indication de problème cardiaque"}
    elif oldpeak >= 1.0:
        risk_factors["Dépression ST (Oldpeak)"] = {"value": str(oldpeak), "status": "préoccupant", "note": "Dépression ST modérée, indication possible de problème cardiaque"}
    elif oldpeak > 0:
        risk_factors["Dépression ST (Oldpeak)"] = {"value": str(oldpeak), "status": "à surveiller", "note": "Légère dépression ST, à surveiller"}
    else:
        risk_factors["Dépression ST (Oldpeak)"] = {"value": str(oldpeak), "status": "normal", "note": "Pas de dépression ST"}
    
    # Analyse de la pente ST
    slopes = {0: "Ascendante", 1: "Plate", 2: "Descendante"}
    slope_status = {0: "favorable", 1: "à surveiller", 2: "préoccupant"}
    slope_note = {
        0: "Pente ascendante, généralement un signe favorable",
        1: "Pente plate, peut indiquer un problème potentiel",
        2: "Pente descendante, souvent associée à des problèmes cardiaques"
    }
    
    try:
        st_slope_int = int(st_slope)
        st_slope_label = slopes.get(st_slope_int, f"Type {st_slope}")
        risk_factors["Pente ST"] = {
            "value": st_slope_label,
            "status": slope_status.get(st_slope_int, "à évaluer"),
            "note": slope_note.get(st_slope_int, "Nécessite une évaluation médicale")
        }
    except (ValueError, TypeError):
        # Si st_slope n'est pas numérique, utiliser la valeur brute
        risk_factors["Pente ST"] = {
            "value": str(st_slope),
            "status": "à évaluer",
            "note": "Nécessite une évaluation médicale"
        }
    
    return risk_factors 