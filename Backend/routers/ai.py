from fastapi import APIRouter, Depends, HTTPException, status, Body
from fastapi.responses import StreamingResponse
from typing import Dict, Any, List, Optional
import io
from utils.security import get_current_user, has_role
from schemas.user import UserRole
from schemas.ai_result import AIResultUpdate
from services import (
    analyze_image, get_analysis_result, get_analysis_by_image,
    validate_analysis, get_ai_model_list, predict_diabetes, generate_diabetes_report,
    generate_diabetes_report_with_pdf, generate_analysis_report_pdf, generate_liver_report_pdf,
    generate_anemia_report_pdf, generate_diabetes_pdf_report, generate_thyroid_report_pdf,
    save_report_to_db, generate_heart_failure_report_pdf, get_blockchain_analysis
)
import uuid
from datetime import datetime
import logging

router = APIRouter()

@router.get("/models")
async def list_ai_models(
    # user = Depends(get_current_user)  # Authentification temporairement désactivée pour test
):
    """
    Récupère la liste des modèles IA disponibles
    """
    result = await get_ai_model_list()
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=result["error"]
        )
    
    return result

@router.post("/analyze/{image_id}")
async def analyze_medical_image(
    image_id: str,
    model_name: str = Body(..., embed=True),
    anemia_model: str = Body("simple", embed=True),
    extract_text: bool = Body(True, embed=True),
    # user = Depends(get_current_user)  # Authentification temporairement désactivée
):
    """
    Analyse une image médicale avec un modèle IA
    
    - **image_id**: ID de l'image à analyser
    - **model_name**: Nom du modèle IA à utiliser
    - **anemia_model**: Type de modèle d'anémie à utiliser ('simple' ou 'advanced')
    - **extract_text**: Si vrai, extrait le texte de l'image avec OCR
    """
    # Utiliser un ID utilisateur fixe pour les tests
    user_id = "64f25b9e1d78135c94b6fc18"  # ID test pour l'analyse sans authentification
    
    result = await analyze_image(image_id, model_name, user_id, anemia_model)
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=result["error"]
        )
    
    return result

@router.get("/results/{result_id}")
async def get_ai_result(
    result_id: str,
    # user = Depends(get_current_user)  # Authentification temporairement désactivée
):
    """
    Récupère un résultat d'analyse par son ID
    
    - **result_id**: ID du résultat d'analyse
    """
    result = await get_analysis_result(result_id)
    
    if not result:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Résultat d'analyse non trouvé"
        )
    
    # Désactivation de la vérification d'accès pour les tests
    """
    # Vérifier les autorisations d'accès (utilisateur propriétaire, médecin ou admin)
    user_id = str(user["_id"])
    result_user_id = result["user_id"]
    user_role = user["role"]
    
    if user_id != result_user_id and user_role not in [UserRole.DOCTOR.value, UserRole.ADMIN.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès non autorisé"
        )
    """
    
    return result

@router.get("/results/image/{image_id}")
async def get_results_for_image(
    image_id: str,
    # user = Depends(get_current_user)  # Authentification temporairement désactivée
):
    """
    Récupère tous les résultats d'analyse pour une image
    
    - **image_id**: ID de l'image
    """
    results = await get_analysis_by_image(image_id)
    
    if not results:
        return {"results": [], "count": 0}
    
    # Désactivation de la vérification d'accès pour les tests
    """
    # Vérifier les autorisations d'accès (utilisateur propriétaire, médecin ou admin)
    user_id = str(user["_id"])
    user_role = user["role"]
    
    # Pour l'instant, vérifier juste le premier résultat (ils ont tous le même user_id)
    result_user_id = results[0]["user_id"]
    
    if user_id != result_user_id and user_role not in [UserRole.DOCTOR.value, UserRole.ADMIN.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès non autorisé"
        )
    """
    
    return {"results": results, "count": len(results)}

@router.put("/validate/{result_id}")
async def validate_ai_result(
    result_id: str,
    validation: AIResultUpdate,
    user = Depends(has_role([UserRole.DOCTOR, UserRole.ADMIN]))
):
    """
    Valide ou invalide un résultat d'analyse (médecins et admins uniquement)
    
    - **result_id**: ID du résultat d'analyse
    - **validation**: Données de validation (doctor_validation, doctor_notes)
    """
    result = await validate_analysis(result_id, str(user["_id"]), validation.dict())
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["error"]
        )
    
    return result

@router.post("/diabetes/predict")
async def predict_diabetes_endpoint(
    patient_data: Dict[str, Any] = Body(...),
    user = Depends(get_current_user)
):
    """
    Prédit si un patient est diabétique en utilisant le modèle Random Forest
    
    - **patient_data**: Données du patient contenant les facteurs de risque
    """
    result = await predict_diabetes(patient_data)
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["error"]
        )
    
    return result

@router.post("/diabetes/report")
async def generate_diabetes_report_endpoint(
    patient_data: Dict[str, Any] = Body(..., embed=True),
    doctor_info: Dict[str, Any] = Body(..., embed=True),
    user = Depends(has_role([UserRole.DOCTOR, UserRole.ADMIN]))
):
    """
    Génère un rapport complet de prédiction de diabète
    
    - **patient_data**: Données du patient contenant les facteurs de risque
    - **doctor_info**: Informations sur le médecin générant le rapport
    """
    result = await generate_diabetes_report(patient_data, doctor_info)
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["error"]
        )
    
    return result

@router.post("/diabetes/report/pdf")
async def generate_diabetes_pdf_report_endpoint(
    patient_data: Dict[str, Any] = Body(..., embed=True),
    doctor_info: Dict[str, Any] = Body(..., embed=True),
    user = Depends(has_role([UserRole.DOCTOR, UserRole.ADMIN]))
):
    """
    Génère un rapport complet de prédiction de diabète avec PDF téléchargeable
    
    - **patient_data**: Données du patient contenant les facteurs de risque
    - **doctor_info**: Informations sur le médecin générant le rapport
    """
    result = await generate_diabetes_report_with_pdf(patient_data, doctor_info)
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["error"]
        )
    
    return result

@router.get("/report/{result_id}")
async def generate_analysis_report(
    result_id: str,
    # user = Depends(get_current_user)  # Authentification temporairement désactivée
):
    """
    Génère un rapport PDF pour un résultat d'analyse
    
    - **result_id**: ID du résultat d'analyse
    """
    # Récupérer le résultat d'analyse
    analysis = await get_analysis_result(result_id)
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Résultat d'analyse non trouvé"
        )
    
    # Désactivation de la vérification d'accès pour les tests
    """
    # Vérifier les autorisations d'accès
    user_id = str(user["_id"])
    result_user_id = analysis["user_id"]
    user_role = user["role"]
    
    if user_id != result_user_id and user_role not in [UserRole.DOCTOR.value, UserRole.ADMIN.value]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Accès non autorisé"
        )
    """
    
    # Utiliser un utilisateur factice pour la génération de rapports
    dummy_user = {
        "_id": "64f25b9e1d78135c94b6fc18",
        "name": "Utilisateur Test",
        "role": "doctor"
    }
    
    # Générer le PDF
    try:
        pdf_bytes = await generate_analysis_report_pdf(analysis, dummy_user)
        
        # Sauvegarder le rapport dans la collection
        save_result = await save_report_to_db({
            "_id": str(uuid.uuid4()),
            "result_id": result_id,
            "disease_type": "analysis",
            "patient_id": analysis.get("patient_id", ""),
            "doctor_id": str(dummy_user.get("_id", "")),
            "generated_at": datetime.utcnow().isoformat(),
            "pdf_name": f"medical-report-analysis-{result_id}.pdf"
        })
        
        if not save_result.get("success"):
            logger.error(f"Erreur lors de la sauvegarde du rapport: {save_result.get('error')}")
            # Ne pas lever d'exception, continuer pour retourner le PDF quand même
            
        # Retourner le PDF comme un fichier à télécharger
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=medical-report-analysis-{result_id}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la génération du rapport: {str(e)}"
        )

@router.get("/disease-report/{disease_type}/{result_id}")
async def generate_disease_specific_report(
    disease_type: str,
    result_id: str,
    # user = Depends(get_current_user)  # Authentification temporairement désactivée
):
    """
    Génère un rapport PDF spécifique à une maladie pour un résultat d'analyse
    
    - **disease_type**: Type de maladie (anemia, liver, thyroid, etc.)
    - **result_id**: ID du résultat d'analyse
    """
    # Récupérer le résultat d'analyse
    analysis = await get_analysis_result(result_id)
    
    if not analysis:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Résultat d'analyse non trouvé"
        )
    
    # Utiliser un utilisateur factice pour la génération de rapports
    dummy_user = {
        "_id": "64f25b9e1d78135c94b6fc18",
        "name": "Utilisateur Test",
        "role": "doctor"
    }
    
    # Générer le PDF selon le type de maladie
    try:
        # Récupérer les informations patient et médecin
        doctor_info = {
            "name": dummy_user.get("name", "Médecin"),
            "id": str(dummy_user.get("_id", "")),
            "speciality": "Médecine générale",
            "hospital": "Centre Hospitalier Universitaire"
        }
        
        # Construire les données du patient à partir de l'analyse
        if disease_type == "liver":
            patient_data = {
                "name": analysis.get("patient_name", "Patient"),
                "id": analysis.get("patient_id", ""),
                "Age of the patient": analysis.get("age", 45),
                "Gender of the patient": 1 if analysis.get("gender", "Male") == "Male" else 0,
                "Total Bilirubin": analysis.get("liver_total_bilirubin", 0.7),
                "Direct Bilirubin": analysis.get("liver_direct_bilirubin", 0.1),
                "Alkphos Alkaline Phosphotase": analysis.get("liver_alkaline_phosphotase", 187),
                "Sgpt Alamine Aminotransferase": analysis.get("liver_alamine_aminotransferase", 16),
                "Sgot Aspartate Aminotransferase": analysis.get("liver_aspartate_aminotransferase", 18),
                "Total Protiens": analysis.get("liver_total_proteins", 6.8),
                "ALB Albumin": analysis.get("liver_albumin", 3.3),
                "A/G Ratio Albumin and Globulin Ratio": analysis.get("liver_globulin_ratio", 0.9),
                "Result": analysis.get("liver_prediction", 0)
            }
            
            # Générer le rapport de foie
            pdf_bytes = await generate_liver_report_pdf(patient_data, doctor_info)
            
        elif disease_type == "anemia":
            patient_data = {
                "name": analysis.get("patient_name", "Patient"),
                "id": analysis.get("patient_id", ""),
                "Gender": 1 if analysis.get("gender", "Male") == "Male" else 0,
                "Hemoglobin": analysis.get("anemia_hemoglobin", 14.9),
                "MCH": analysis.get("anemia_mch", 22.7),
                "MCHC": analysis.get("anemia_mchc", 29.1),
                "MCV": analysis.get("anemia_mcv", 83.7),
                "Result": analysis.get("anemia_prediction", 0)
            }
            
            # Générer le rapport d'anémie
            pdf_bytes = await generate_anemia_report_pdf(patient_data, doctor_info)
            
        elif disease_type == "diabetes":
            patient_data = {
                "name": analysis.get("patient_name", "Patient"),
                "id": analysis.get("patient_id", ""),
                "age": analysis.get("age", 45),
                "gender": analysis.get("gender", "Male"),
                "pregnancies": analysis.get("diabetes_pregnancies", 0),
                "glucose": analysis.get("diabetes_glucose", 85),
                "bloodpressure": analysis.get("diabetes_bloodpressure", 66),
                "skinthickness": analysis.get("diabetes_skinthickness", 29),
                "insulin": analysis.get("diabetes_insulin", 0),
                "bmi": analysis.get("diabetes_bmi", 26.6),
                "diabetespedigreefunction": analysis.get("diabetes_pedigreefunction", 0.351),
                "Result": analysis.get("diabetes_prediction", 0)
            }
            
            # Générer les résultats de prédiction
            prediction_result = {
                "success": True,
                "prediction": {"class": analysis.get("diabetes_prediction", 0), "label": "Diabète" if analysis.get("diabetes_prediction", 0) == 1 else "Non Diabétique"},
                "probability": {"diabetic": analysis.get("diabetes_probability", 0.2), "not_diabetic": 1 - analysis.get("diabetes_probability", 0.2)},
                "model_info": {"name": "RandomForest", "version": "1.0"}
            }
            
            # Générer le rapport de diabète
            pdf_result = await generate_diabetes_pdf_report(patient_data, doctor_info, prediction_result)
            pdf_path = pdf_result.get("report_path", "")
            
            # Lire le contenu du fichier PDF
            with open(pdf_path, "rb") as file:
                pdf_bytes = file.read()
                
        elif disease_type == "thyroid":
            patient_data = {
                "name": analysis.get("patient_name", "Patient"),
                "id": analysis.get("patient_id", ""),
                "age": analysis.get("age", 45),
                "gender": analysis.get("gender", "Male"),
                "thyroid_type": analysis.get("thyroid_type", "Normal"),
                "Result": analysis.get("thyroid_prediction", 0)
            }
            
            # Générer le rapport de thyroïde
            pdf_bytes = await generate_thyroid_report_pdf(patient_data, doctor_info)
            
        elif disease_type in ["heart_failure", "cardiac", "heart"]:
            patient_data = {
                "name": analysis.get("patient_name", "Patient"),
                "id": analysis.get("patient_id", ""),
                "age": analysis.get("age", 45),
                "gender": analysis.get("gender", "Male"),
                "creatinine": analysis.get("creatinine", 1.0),
                "ejection_fraction": analysis.get("ejection_fraction", 60),
                "platelets": analysis.get("platelets", 250),
                "hemoglobin": analysis.get("hemoglobin", 14),
                "Result": analysis.get("heart_failure_prediction", 0)
            }
            
            # Générer le rapport d'insuffisance cardiaque
            pdf_bytes = await generate_heart_failure_report_pdf(patient_data, doctor_info)
            
        else:
            # Fallback sur le rapport générique
            pdf_bytes = await generate_analysis_report_pdf(analysis, dummy_user)
            
        # Sauvegarder le rapport dans la collection
        save_result = await save_report_to_db({
            "_id": str(uuid.uuid4()),
            "result_id": result_id,
            "disease_type": disease_type,
            "patient_id": analysis.get("patient_id", ""),
            "doctor_id": str(dummy_user.get("_id", "")),
            "generated_at": datetime.utcnow().isoformat(),
            "pdf_name": f"medical-report-{disease_type}-{result_id}.pdf"
        })
        
        if not save_result.get("success"):
            logger.error(f"Erreur lors de la sauvegarde du rapport: {save_result.get('error')}")
            # Ne pas lever d'exception, continuer pour retourner le PDF quand même
            
        # Retourner le PDF comme un fichier à télécharger
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={
                "Content-Disposition": f"attachment; filename=medical-report-{disease_type}-{result_id}.pdf"
            }
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la génération du rapport spécifique: {str(e)}"
        )

@router.get("/blockchain/{record_id}")
async def get_blockchain_analysis_endpoint(
    record_id: str,
    # user = Depends(get_current_user)  # Authentification temporairement désactivée
):
    """
    Récupère un résultat d'analyse depuis la blockchain par son ID de record
    
    - **record_id**: ID du record blockchain à récupérer
    """
    result = await get_blockchain_analysis(record_id)
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=result["error"]
        )
    
    return result 