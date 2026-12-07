from ..services.ai_service import predict_diabetes, predict_heart_failure, predict_liver_disease, predict_anemia, save_prediction_result

@router.post("/generic-prediction")
async def generic_prediction(prediction_data: dict):
    """Endpoint générique pour les prédictions non spécifiques"""
    try:
        # Effectuer la prédiction (code existant)
        result = {
            "prediction": "Résultat de prédiction",
            "probability": 0.85,
            "details": prediction_data.get("details", {})
        }
        
        # Sauvegarder dans MongoDB et Blockchain
        await save_prediction_result(result, prediction_data.get("patient"))
        
        return result
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction générique: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erreur lors de la prédiction: {str(e)}") 