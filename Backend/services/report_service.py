from typing import Dict, Any, List, Optional
from datetime import datetime
from bson import ObjectId
from config.database import get_database
import logging

logger = logging.getLogger(__name__)

async def get_reports_by_doctor(doctor_id: str) -> List[Dict[str, Any]]:
    """
    Récupère tous les rapports générés par un médecin.
    
    Args:
        doctor_id: ID du médecin
        
    Returns:
        Liste des rapports générés par le médecin
    """
    try:
        db = await get_database()
        
        # Convertir doctor_id en ObjectId si ce n'est pas déjà fait
        if not isinstance(doctor_id, ObjectId) and doctor_id:
            try:
                doctor_id_obj = ObjectId(doctor_id)
            except:
                doctor_id_obj = doctor_id  # Garder la valeur d'origine si conversion impossible
        else:
            doctor_id_obj = doctor_id
            
        # Récupérer tous les rapports du médecin
        pipeline = [
            {"$match": {"doctor_id": doctor_id_obj}},
            {"$sort": {"generated_at": -1}},  # Tri par date de génération (plus récent d'abord)
            {"$lookup": {
                "from": "patients",
                "localField": "patient_id",
                "foreignField": "_id",
                "as": "patient_info"
            }},
            {"$unwind": {"path": "$patient_info", "preserveNullAndEmptyArrays": True}},
            {"$lookup": {
                "from": "analysis_results",
                "localField": "result_id",
                "foreignField": "_id",
                "as": "analysis_info"
            }},
            {"$unwind": {"path": "$analysis_info", "preserveNullAndEmptyArrays": True}},
            {"$project": {
                "_id": 1,
                "result_id": 1,
                "disease_type": 1,
                "patient_id": 1,
                "doctor_id": 1,
                "generated_at": 1,
                "pdf_name": 1,
                "pdf_url": 1,
                "report_status": 1,
                "patient_name": {"$ifNull": ["$patient_info.name", "Patient inconnu"]},
                "analysis_date": {"$ifNull": ["$analysis_info.created_at", "$generated_at"]}
            }}
        ]
        
        reports = await db.reports.aggregate(pipeline).to_list(100)  # Limiter à 100 rapports maximum
        
        # Convertir les ObjectId et les dates en strings pour la sérialisation JSON
        for report in reports:
            if isinstance(report.get("_id"), ObjectId):
                report["_id"] = str(report["_id"])
            if isinstance(report.get("result_id"), ObjectId):
                report["result_id"] = str(report["result_id"])
            if isinstance(report.get("patient_id"), ObjectId):
                report["patient_id"] = str(report["patient_id"])
            if isinstance(report.get("doctor_id"), ObjectId):
                report["doctor_id"] = str(report["doctor_id"])
            
            # Assurer que le type de maladie est lisible
            if report.get("disease_type"):
                report["disease_type_display"] = {
                    "anemia": "Anémie",
                    "diabetes": "Diabète",
                    "heart_failure": "Insuffisance cardiaque",
                    "liver": "Maladie du foie",
                    "thyroid": "Thyroïde",
                    "analysis": "Analyse générale"
                }.get(report["disease_type"], report["disease_type"].capitalize())
                
        return reports
        
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des rapports du médecin {doctor_id}: {e}")
        return []

async def get_report_by_id(report_id: str) -> Optional[Dict[str, Any]]:
    """
    Récupère un rapport par son ID.
    
    Args:
        report_id: ID du rapport
        
    Returns:
        Données du rapport ou None si non trouvé
    """
    try:
        db = await get_database()
        
        # Convertir report_id en ObjectId
        if not isinstance(report_id, ObjectId):
            try:
                report_id = ObjectId(report_id)
            except:
                logger.error(f"ID de rapport invalide: {report_id}")
                return None
                
        report = await db.reports.find_one({"_id": report_id})
        
        if not report:
            return None
            
        # Convertir les ObjectId et les dates en strings pour la sérialisation JSON
        if isinstance(report.get("_id"), ObjectId):
            report["_id"] = str(report["_id"])
        if isinstance(report.get("result_id"), ObjectId):
            report["result_id"] = str(report["result_id"])
        if isinstance(report.get("patient_id"), ObjectId):
            report["patient_id"] = str(report["patient_id"])
        if isinstance(report.get("doctor_id"), ObjectId):
            report["doctor_id"] = str(report["doctor_id"])
            
        return report
        
    except Exception as e:
        logger.error(f"Erreur lors de la récupération du rapport {report_id}: {e}")
        return None 