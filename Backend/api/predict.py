from fastapi import APIRouter, File, UploadFile, Form, Body, HTTPException
from fastapi.responses import JSONResponse
from typing import Optional, List, Dict, Any
import cv2
import numpy as np
import tempfile
from pydantic import BaseModel
import shutil
import os
import json
import pickle
import pandas as pd

from utils.simple_diabetes_predictor import predict_diabetes
from utils.simple_anemia_predictor import predict_anemia as simple_predict_anemia
from utils.anemia_predictor import predict_anemia as advanced_predict_anemia

router = APIRouter(
    prefix="/api",
    tags=["predictions"],
    responses={404: {"description": "Not found"}},
)

class DiabetesInput(BaseModel):
    Pregnancies: int
    Glucose: float
    BloodPressure: float
    SkinThickness: float
    Insulin: float
    BMI: float
    DiabetesPedigreeFunction: float
    Age: int

class AnemiaInput(BaseModel):
    Gender: int
    Hemoglobin: float
    MCH: float
    MCHC: float
    MCV: float

@router.post("/predict-diabetes")
async def predict_diabetes(data: DiabetesInput):
    try:
        # Charger le modèle de prédiction du diabète
        with open('models/diabetes_model.pkl', 'rb') as f:
            model = pickle.load(f)
        
        # Préparer les données d'entrée
        input_data = {
            'Pregnancies': data.Pregnancies,
            'Glucose': data.Glucose,
            'BloodPressure': data.BloodPressure,
            'SkinThickness': data.SkinThickness,
            'Insulin': data.Insulin,
            'BMI': data.BMI,
            'DiabetesPedigreeFunction': data.DiabetesPedigreeFunction,
            'Age': data.Age
        }
        
        # Créer un DataFrame
        df = pd.DataFrame([input_data])
        
        # Faire la prédiction
        prediction = int(model.predict(df)[0])
        probability = float(model.predict_proba(df)[0][1])
        
        return {
            "success": True,
            "prediction": prediction,
            "probability": probability,
            "message": "Prédiction de diabète effectuée avec succès"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la prédiction: {str(e)}"
        )

@router.post("/predict-anemia")
async def predict_anemia(data: AnemiaInput):
    try:
        # Charger le modèle de prédiction d'anémie
        with open('models/GradientBoosting_anemia_model.pkl', 'rb') as f:
            loaded_model = pickle.load(f)
        
        # Préparer les données d'entrée
        new_data = pd.DataFrame({
            'Gender': [data.Gender],
            'Hemoglobin': [data.Hemoglobin],
            'MCH': [data.MCH],
            'MCHC': [data.MCHC],
            'MCV': [data.MCV]
        })
        
        # Faire la prédiction
        prediction = int(loaded_model.predict(new_data)[0])
        
        # Si le modèle a une méthode predict_proba, utiliser
        try:
            probability = float(loaded_model.predict_proba(new_data)[0][1])
        except:
            # Sinon, utiliser une valeur par défaut
            probability = float(prediction)
        
        return {
            "success": True,
            "prediction": prediction,
            "probability": probability,
            "message": "Prédiction d'anémie effectuée avec succès"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la prédiction: {str(e)}"
        )

@router.post("/predict-anemia-advanced")
async def predict_anemia_advanced(data: AnemiaInput):
    try:
        # Charger le modèle de prédiction d'anémie avancé
        with open('models/advanced_anemia_model.pkl', 'rb') as f:
            loaded_model = pickle.load(f)
        
        # Préparer les données d'entrée
        new_data = pd.DataFrame({
            'Gender': [data.Gender],
            'Hemoglobin': [data.Hemoglobin],
            'MCH': [data.MCH],
            'MCHC': [data.MCHC],
            'MCV': [data.MCV]
        })
        
        # Faire la prédiction
        prediction = int(loaded_model.predict(new_data)[0])
        
        # Si le modèle a une méthode predict_proba, utiliser
        try:
            probability = float(loaded_model.predict_proba(new_data)[0][1])
        except:
            # Sinon, utiliser une valeur par défaut
            probability = float(prediction)
        
        return {
            "success": True,
            "prediction": prediction,
            "probability": probability,
            "message": "Prédiction d'anémie avancée effectuée avec succès"
        }
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la prédiction: {str(e)}"
        )

@router.post("/predict-anemia-image")
async def predict_anemia_from_image(
    file: UploadFile = File(...),
    model_type: str = Form("advanced")
):
    """
    Endpoint pour prédire l'anémie à partir d'une image de rapport médical.
    Utilise le modèle avancé par défaut car il est requis pour l'extraction des données à partir d'images.
    
    Args:
        file: Image du rapport médical
        model_type: Type de modèle à utiliser (ignoré car seul le modèle avancé peut traiter les images)
    
    Returns:
        Résultats de la prédiction
    """
    try:
        # Vérifier que le modèle approprié est utilisé pour l'analyse d'image
        if model_type != "advanced":
            # Avertissement silencieux - nous utilisons toujours le modèle avancé pour les images
            pass
            
        # Créer un fichier temporaire pour l'image
        with tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(file.filename)[1]) as temp:
            # Écrire le contenu du fichier uploadé dans le fichier temporaire
            shutil.copyfileobj(file.file, temp)
            temp_path = temp.name
            
        # Fermer le fichier uploadé
        file.file.close()
        
        try:
            # Utiliser le modèle avancé pour l'extraction et la prédiction
            result = advanced_predict_anemia(image_path=temp_path)
            
            # Supprimer le fichier temporaire après utilisation
            if os.path.exists(temp_path):
                os.unlink(temp_path)
                
            if not result.get("success", False):
                raise HTTPException(status_code=500, detail=result.get("error", "Erreur lors de la prédiction d'anémie"))
                
            return result
            
        except Exception as e:
            # Supprimer le fichier temporaire en cas d'erreur
            if os.path.exists(temp_path):
                os.unlink(temp_path)
            raise e
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erreur lors de la prédiction d'anémie à partir de l'image: {str(e)}") 