from fastapi import APIRouter, Depends, HTTPException, status, Query, UploadFile, Form, File, Request
from fastapi.responses import JSONResponse
from typing import List, Optional
from config.database import patients, motor_db, get_database
from models.patient import Patient, PatientCreate
from bson import ObjectId
import logging
from datetime import datetime
import json
import traceback
from config.settings import settings

# Configuration du logging
logger = logging.getLogger("patients_router")

# Création du routeur
router = APIRouter()

# Helper pour convertir l'ObjectId MongoDB en str
def patient_helper(patient) -> dict:
    """Convertit un document MongoDB en modèle Patient"""
    return {
        "id": str(patient["_id"]),
        "name": patient["name"],
        "age": patient["age"],
        "gender": patient["gender"],
        "condition": patient["condition"],
        "status": patient["status"],
        "phone": patient["phone"],
        "email": patient["email"],
        "notes": patient.get("notes", ""),
        "assignedDoctor": patient["assignedDoctor"],
        "avatar": patient.get("avatar", "/avatars/default.jpg"),
        "lastVisit": patient.get("lastVisit", ""),
        "nextAppointment": patient.get("nextAppointment", ""),
        "bloodSugar": patient.get("bloodSugar"),
        "bloodPressure": patient.get("bloodPressure"),
        "enzymesHépatiques": patient.get("enzymesHépatiques"),
        "bilirubine": patient.get("bilirubine"),
        "walletAddress": patient.get("walletAddress"),
        # New settings fields
        "comm_email": patient.get("comm_email", True),
        "comm_sms": patient.get("comm_sms", False),
        "comm_push": patient.get("comm_push", True),
        "preferred_language": patient.get("preferred_language", "en"),
        "timezone": patient.get("timezone", "UTC"),
        "emergency_contact_name": patient.get("emergency_contact_name"),
        "emergency_contact_relation": patient.get("emergency_contact_relation"),
        "emergency_contact_phone": patient.get("emergency_contact_phone"),
    }

# Obtenir tous les patients
@router.get("/", response_model=List[Patient])
async def get_patients(
    skip: int = 0, 
    limit: int = 100, 
    condition: Optional[str] = None
):
    """
    Récupère la liste des patients.
    Peut être filtré par condition médicale.
    """
    try:
        # Construction du filtre
        filter_query = {}
        if condition and condition != "All":
            filter_query["condition"] = condition
            
        # Récupération des patients avec pagination
        patients_cursor = patients.find(filter_query).skip(skip).limit(limit)
        patients_list = []
        
        async for patient in patients_cursor:
            patients_list.append(patient_helper(patient))
            
        return patients_list
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des patients: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la récupération des patients"
        )

# Obtenir un patient par ID
@router.get("/{patient_id}", response_model=Patient)
async def get_patient(patient_id: str):
    """Récupère les détails d'un patient spécifique"""
    try:
        # Valider l'ID
        if not ObjectId.is_valid(patient_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="ID de patient invalide"
            )
            
        # Récupérer le patient
        patient = await patients.find_one({"_id": ObjectId(patient_id)})
        if patient is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Patient avec ID {patient_id} non trouvé"
            )
            
        return patient_helper(patient)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur lors de la récupération du patient {patient_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la récupération du patient"
        )

# Créer un nouveau patient
@router.post("/", status_code=status.HTTP_201_CREATED)
async def create_patient(patient: PatientCreate):
    """Crée un nouveau patient"""
    try:
        # Logging des données reçues
        logger.info(f"Tentative de création d'un patient avec les données: {patient.dict()}")
        
        # Vérification si un patient avec le même email existe déjà
        existing_patient = await patients.find_one({"email": patient.email})
        if existing_patient:
            logger.warning(f"Un patient avec l'email {patient.email} existe déjà")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Un patient avec l'email {patient.email} existe déjà"
            )
        
        # Préparer les données
        patient_data = patient.dict()
        
        # Ajout de la date de visite si non fournie
        if not patient_data.get("lastVisit"):
            patient_data["lastVisit"] = datetime.now().strftime("%d/%m/%Y")
            
        # Insertion dans MongoDB
        logger.info(f"Tentative d'insertion du patient dans MongoDB")
        new_patient = await patients.insert_one(patient_data)
        
        # Récupérer le patient créé
        created_patient = await patients.find_one({"_id": new_patient.inserted_id})
        
        logger.info(f"Nouveau patient créé: {patient_data['name']} (ID: {new_patient.inserted_id})")
        
        # Formatage du patient pour la réponse
        patient_data = patient_helper(created_patient)
        
        # Enregistrer automatiquement le patient dans la blockchain
        try:
            from services.ai_service import register_patient_to_blockchain
            
            # Appel asynchrone pour enregistrer dans la blockchain
            # Utilisation d'une tâche en arrière-plan pour ne pas bloquer la réponse API
            import asyncio
            blockchain_task = asyncio.create_task(register_patient_to_blockchain(str(new_patient.inserted_id)))
            logger.info(f"Tâche d'enregistrement blockchain initiée pour le patient: {str(new_patient.inserted_id)}")
        except Exception as blockchain_error:
            # Ne pas bloquer la création même si l'enregistrement blockchain échoue
            logger.error(f"Erreur lors de l'enregistrement blockchain (sera réessayé plus tard): {str(blockchain_error)}")
        
        # Retourner une réponse claire avec statut et données
        return {
            "status": "success",
            "message": f"Patient {patient_data['name']} ajouté avec succès",
            "patient": patient_data
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur lors de la création du patient: {str(e)}")
        logger.error(f"Détails de l'erreur: {traceback.format_exc()}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la création du patient: {str(e)}"
        )

# Mettre à jour un patient
@router.put("/{patient_id}", response_model=Patient)
async def update_patient(patient_id: str, patient_data: PatientCreate):
    """Met à jour les informations d'un patient existant"""
    try:
        # Valider l'ID
        if not ObjectId.is_valid(patient_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="ID de patient invalide"
            )
            
        # Vérifier si le patient existe
        existing_patient = await patients.find_one({"_id": ObjectId(patient_id)})
        if not existing_patient:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Patient avec ID {patient_id} non trouvé"
            )
            
        # Préparer les données à mettre à jour
        update_data = patient_data.dict(exclude_unset=True)
        
        # Mettre à jour
        await patients.update_one(
            {"_id": ObjectId(patient_id)}, 
            {"$set": update_data}
        )
        
        # Récupérer le patient mis à jour
        updated_patient = await patients.find_one({"_id": ObjectId(patient_id)})
        
        # Mettre à jour automatiquement le patient dans la blockchain
        try:
            from services.ai_service import register_patient_to_blockchain
            
            # Appel asynchrone pour mettre à jour dans la blockchain
            # Utilisation d'une tâche en arrière-plan pour ne pas bloquer la réponse API
            import asyncio
            blockchain_task = asyncio.create_task(register_patient_to_blockchain(patient_id))
            logger.info(f"Tâche de mise à jour blockchain initiée pour le patient: {patient_id}")
        except Exception as blockchain_error:
            # Ne pas bloquer la mise à jour même si l'enregistrement blockchain échoue
            logger.error(f"Erreur lors de la mise à jour blockchain (sera réessayée plus tard): {str(blockchain_error)}")
        
        logger.info(f"Patient mis à jour: {update_data.get('name', existing_patient['name'])} (ID: {patient_id})")
        return patient_helper(updated_patient)
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur lors de la mise à jour du patient {patient_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la mise à jour du patient"
        )

# Supprimer un patient
@router.delete("/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_patient(patient_id: str):
    """Supprime un patient de la base de données"""
    try:
        # Valider l'ID
        if not ObjectId.is_valid(patient_id):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="ID de patient invalide"
            )
            
        # Vérifier si le patient existe
        existing_patient = await patients.find_one({"_id": ObjectId(patient_id)})
        if not existing_patient:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Patient avec ID {patient_id} non trouvé"
            )
            
        # Supprimer le patient
        await patients.delete_one({"_id": ObjectId(patient_id)})
        
        logger.info(f"Patient supprimé: ID {patient_id}")
        return None
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Erreur lors de la suppression du patient {patient_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Erreur lors de la suppression du patient"
        )

# Endpoints pour les rapports des patients
@router.post("/reports")
async def save_patient_report(
    request: Request,
    file: Optional[UploadFile] = File(None),
    report: str = Form(...),
):
    """
    Enregistre un rapport médical pour un patient
    
    Args:
        file: Fichier optionnel associé au rapport (image, PDF, etc.)
        report: Données du rapport au format JSON
    
    Returns:
        Le rapport sauvegardé
    """
    try:
        # Parser les données JSON du rapport
        logger.info("Tentative de sauvegarde d'un rapport patient")
        report_data = json.loads(report)
        
        # Vérifier que l'ID du patient est fourni
        patient_id = report_data.get('patientId')
        if not patient_id:
            logger.error("ID du patient manquant dans la requête")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="ID du patient requis"
            )
        
        # Log the patient ID for debugging
        logger.info(f"Patient ID reçu: {patient_id}")
        
        # Valider l'ID du patient - accepter les ID non-ObjectId mais les stocker comme string
        is_valid_object_id = ObjectId.is_valid(patient_id)
        logger.info(f"ID est un ObjectId valide: {is_valid_object_id}")
        
        # Vérifier que le patient existe si c'est un ObjectId valide
        patient = None
        if is_valid_object_id:
            logger.info(f"Vérification existence du patient avec ObjectId: {patient_id}")
            patient = await patients.find_one({"_id": ObjectId(patient_id)})
        
        # Fallback à chercher par string ID si pas trouvé avec ObjectId
        if not patient:
            logger.info(f"Recherche du patient par string ID: {patient_id}")
            patient = await patients.find_one({"id": patient_id})
            
        # Si toujours pas trouvé, créer un patient temporaire pour les tests
        if not patient and settings.debug:
            logger.warning(f"Patient non trouvé, création d'un patient temporaire pour debug: {patient_id}")
            patient = {
                "_id": patient_id,
                "name": "Patient temporaire",
                "email": f"temp_{patient_id}@example.com"
            }
        elif not patient:
            logger.error(f"Patient non trouvé: {patient_id}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Patient avec ID {patient_id} non trouvé"
            )
        
        # Stocker le fichier si fourni
        file_path = None
        if file and file.filename:
            try:
                # Générer un nom de fichier unique
                file_ext = file.filename.split(".")[-1]
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                unique_filename = f"{patient_id}_{timestamp}.{file_ext}"
                file_path = f"uploads/reports/{unique_filename}"
                
                # Sauvegarder le fichier
                logger.info(f"Sauvegarde du fichier: {file_path}")
                file_content = await file.read()
                with open(file_path, "wb") as f:
                    f.write(file_content)
            except Exception as e:
                logger.error(f"Erreur lors de la sauvegarde du fichier: {str(e)}")
                # Continue même si la sauvegarde du fichier échoue
        
        # Préparer les données du rapport
        logger.info("Récupération de la connexion à la base de données")
        # Utilisation directe de motor_db au lieu de get_database()
        from config.database import motor_db
        
        # Imprimer les diagnostics de connexion
        logger.info(f"URL MongoDB: {motor_db.client.address if hasattr(motor_db.client, 'address') else str(motor_db.client)}")
        logger.info(f"Base de données: {motor_db.name}")
        
        # Vérifier que la collection existe, sinon la créer
        if "medical_reports" not in await motor_db.list_collection_names():
            logger.info("Création de la collection medical_reports")
            await motor_db.create_collection("medical_reports")
            
        # Créer le document à insérer
        new_report = {
            # Stocker l'ID du patient comme string
            "patient_id": patient_id,
            "test_type": report_data.get('testType'),
            "diagnosis": report_data.get('diagnosis'),
            "confidence": report_data.get('confidence'),
            "details": report_data.get('details'),
            "recommendations": report_data.get('recommendations'),
            "date": report_data.get('date') or datetime.now().isoformat(),
            "file_path": file_path,
            "patient_notes": report_data.get('patientNotes', ''),
            "created_at": datetime.now(),
            "visualizations": report_data.get('visualizations', []),
            "findings": report_data.get('findings', []),
            "prediction": report_data.get('prediction'),
            "probability": report_data.get('probability'),
            "model_type": report_data.get('modelType'),
            "thyroid_type": report_data.get('thyroidType'),
        }
        
        logger.info(f"Tentative d'insertion du rapport dans la collection medical_reports")
        # Insérer le rapport dans la base de données
        try:
            result = await motor_db.medical_reports.insert_one(new_report)
            logger.info(f"Rapport inséré avec succès, ID: {result.inserted_id}")
        except Exception as e:
            logger.error(f"Erreur lors de l'insertion dans MongoDB: {str(e)}")
            error_detail = {
                "message": f"Erreur d'insertion dans la base de données: {str(e)}",
                "traceback": traceback.format_exc() if settings.debug else None
            }
            return JSONResponse(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                content=error_detail
            )
        
        # Récupérer le rapport créé
        logger.info(f"Récupération du rapport créé avec ID: {result.inserted_id}")
        created_report = await motor_db.medical_reports.find_one({"_id": result.inserted_id})
        
        if not created_report:
            logger.error(f"Rapport inséré mais impossible à récupérer")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Rapport inséré mais impossible à récupérer"
            )
        
        # Convertir les ObjectId en strings pour la réponse JSON
        created_report["_id"] = str(created_report["_id"])
        # Le patient_id est déjà une string, pas besoin de conversion
        
        logger.info(f"Rapport médical sauvegardé avec succès: {created_report['_id']}")
        return created_report
        
    except json.JSONDecodeError as e:
        logger.error(f"Format JSON invalide: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Format JSON invalide pour les données du rapport"
        )
    except Exception as e:
        logger.error(f"Erreur lors de l'enregistrement du rapport: {str(e)}", exc_info=True)
        error_detail = {
            "message": f"Erreur lors de l'enregistrement du rapport: {str(e)}",
            "traceback": traceback.format_exc() if settings.debug else None
        }
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content=error_detail
        )

@router.get("/reports")
async def get_patient_reports(
    patientId: str,
    limit: int = 10,
):
    """
    Récupère les rapports médicaux d'un patient
    
    Args:
        patientId: ID du patient
        limit: Nombre maximum de rapports à récupérer
    
    Returns:
        Liste des rapports du patient
    """
    try:
        logger.info(f"Récupération des rapports pour le patient: {patientId}")
        
        # Récupérer les rapports
        from config.database import motor_db
        
        # Vérifier que la collection existe
        if "medical_reports" not in await motor_db.list_collection_names():
            logger.warning("Collection medical_reports n'existe pas encore")
            return []
        
        logger.info(f"Recherche des rapports pour le patient ID: {patientId}")
        
        # Recherche directe par string ID (pas de conversion en ObjectId)
        reports_cursor = motor_db.medical_reports.find(
            {"patient_id": patientId}
        ).sort("created_at", -1).limit(limit)
        
        reports = []
        async for report in reports_cursor:
            # Convertir les ObjectId en strings pour la réponse JSON
            logger.debug(f"Conversion du rapport: {report.get('_id')}")
            report["id"] = str(report.pop("_id"))
            # Ne pas convertir patient_id car déjà en string
            report["patientId"] = report.pop("patient_id")
            reports.append(report)
        
        logger.info(f"Nombre de rapports trouvés: {len(reports)}")
        return reports
        
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des rapports: {str(e)}", exc_info=True)
        return JSONResponse(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            content={
                "message": f"Erreur lors de la récupération des rapports: {str(e)}",
                "traceback": traceback.format_exc() if settings.debug else None
            }
        )

@router.get("/test-db-connection")
async def test_db_connection():
    """
    Endpoint de test pour vérifier la connexion à MongoDB
    """
    try:
        # Importer directement ici pour éviter les problèmes circulaires
        from config.database import motor_db
        import json
        import sys
        import os
        
        # Informations de base sur l'environnement
        env_info = {
            "python_version": sys.version,
            "current_dir": os.getcwd(),
            "mongodb_url": motor_db.client.address if hasattr(motor_db.client, "address") else str(motor_db.client),
            "database_name": motor_db.name,
        }
        
        # Tester la connexion
        server_info = None
        collections = None
        test_insert = None
        
        try:
            server_info = await motor_db.command("serverStatus")
            if server_info:
                server_info = {"version": server_info.get("version", "unknown")}
        except Exception as e:
            server_info = {"error": str(e)}
            
        try:
            collections = await motor_db.list_collection_names()
        except Exception as e:
            collections = {"error": str(e)}
            
        # Essayer d'insérer et de récupérer un document test
        try:
            # Vérifier si la collection existe, sinon la créer
            if "test_collection" not in await motor_db.list_collection_names():
                await motor_db.create_collection("test_collection")
                
            result = await motor_db.test_collection.insert_one({"test": "document", "timestamp": str(datetime.now())})
            test_doc = await motor_db.test_collection.find_one({"_id": result.inserted_id})
            
            if test_doc:
                test_doc["_id"] = str(test_doc["_id"])  # Convertir ObjectId en string
                test_insert = {"success": True, "document": test_doc}
            else:
                test_insert = {"success": False, "error": "Document not found after insert"}
        except Exception as e:
            test_insert = {"success": False, "error": str(e)}
            
        return {
            "status": "ok",
            "environment": env_info,
            "server_info": server_info,
            "collections": collections,
            "test_insert": test_insert
        }
        
    except Exception as e:
        import traceback
        return {
            "status": "error",
            "error": str(e),
            "traceback": traceback.format_exc()
        }

# Nouvel endpoint dédié pour lister tous les patients avec un format de réponse standardisé
@router.get("/list-all", response_model=None)
async def list_all_patients():
    """
    Récupère la liste complète des patients sans filtrage.
    Utilise un format de réponse standardisé pour faciliter l'intégration avec le frontend.
    """
    try:
        logger.info("Récupération de tous les patients de la base de données")
        
        # Récupération de tous les patients sans pagination
        patients_cursor = patients.find({})
        patients_list = []
        
        async for patient in patients_cursor:
            # Utilisation du helper pour formater chaque patient
            formatted_patient = patient_helper(patient)
            logger.debug(f"Patient trouvé: {formatted_patient['name']} (ID: {formatted_patient['id']})")
            patients_list.append(formatted_patient)
            
        total_patients = len(patients_list)
        logger.info(f"Nombre total de patients récupérés: {total_patients}")
        
        # Réponse standardisée incluant des métadonnées utiles
        return {
            "status": "success",
            "message": f"{total_patients} patients trouvés",
            "count": total_patients,
            "patients": patients_list
        }
    except Exception as e:
        logger.error(f"Erreur lors de la récupération de tous les patients: {str(e)}")
        logger.error(traceback.format_exc())
        return {
            "status": "error",
            "message": f"Erreur lors de la récupération des patients: {str(e)}",
            "count": 0,
            "patients": []
        }

@router.post("/register-blockchain/{patient_id}", response_model=None)
async def register_patient_blockchain(patient_id: str):
    """
    Enregistre un patient dans la blockchain avec ses informations médicales.
    Si certaines informations médicales sont manquantes, elles seront générées aléatoirement.
    
    Args:
        patient_id: ID du patient à enregistrer
    
    Returns:
        Résultat de l'opération d'enregistrement
    """
    try:
        logger.info(f"Tentative d'enregistrement du patient {patient_id} dans la blockchain")
        
        # Valider l'ID patient
        if not ObjectId.is_valid(patient_id):
            logger.error(f"ID patient invalide: {patient_id}")
            return {
                "success": False,
                "message": "ID patient invalide",
                "patient_id": patient_id
            }
        
        # Importer la fonction depuis le service AI
        from services.ai_service import register_patient_to_blockchain
        
        # Appeler la fonction pour enregistrer le patient
        result = await register_patient_to_blockchain(patient_id)
        
        # Journaliser le résultat
        if result.get("success", False):
            logger.info(f"Patient {patient_id} enregistré avec succès dans la blockchain")
        else:
            logger.error(f"Échec de l'enregistrement du patient {patient_id} dans la blockchain: {result.get('error', 'Erreur inconnue')}")
        
        # Retourner le résultat
        return {
            "status": "success" if result.get("success", False) else "error",
            "message": result.get("message", "Opération terminée"),
            "details": result
        }
        
    except Exception as e:
        logger.error(f"Erreur lors de l'enregistrement du patient dans la blockchain: {str(e)}")
        logger.error(traceback.format_exc())
        return {
            "status": "error",
            "message": f"Erreur lors de l'enregistrement du patient dans la blockchain: {str(e)}",
            "details": {
                "error": str(e),
                "traceback": traceback.format_exc() if settings.debug else None
            }
        }

@router.post("/register-all-blockchain", response_model=None)
async def register_all_patients_blockchain():
    """
    Enregistre automatiquement tous les patients existants dans la blockchain.
    Cette opération s'exécute en arrière-plan et n'attend pas la fin de tous les enregistrements.
    
    Returns:
        Un résumé de l'opération initiée
    """
    try:
        logger.info("Tentative d'enregistrement de tous les patients dans la blockchain")
        
        # Compter le nombre total de patients
        total_patients = await patients.count_documents({})
        logger.info(f"Nombre total de patients à enregistrer: {total_patients}")
        
        if total_patients == 0:
            return {
                "status": "warning",
                "message": "Aucun patient à enregistrer"
            }
        
        # Récupérer tous les IDs des patients
        patient_ids = []
        async for patient in patients.find({}, {"_id": 1}):
            patient_ids.append(str(patient["_id"]))
        
        # Importer la fonction depuis le service AI
        from services.ai_service import register_patient_to_blockchain
        import asyncio
        
        # Créer les tâches d'enregistrement en arrière-plan
        tasks = []
        for patient_id in patient_ids:
            # Créer une tâche pour chaque patient
            task = asyncio.create_task(register_patient_to_blockchain(patient_id))
            tasks.append(task)
        
        # Ne pas attendre la fin des tâches pour rendre la réponse
        logger.info(f"{len(tasks)} tâches d'enregistrement blockchain initiées")
        
        return {
            "status": "success",
            "message": f"{len(tasks)} tâches d'enregistrement blockchain initiées",
            "details": {
                "total_patients": total_patients,
                "tasks_initiated": len(tasks)
            }
        }
        
    except Exception as e:
        logger.error(f"Erreur lors de l'enregistrement de tous les patients dans la blockchain: {str(e)}")
        logger.error(traceback.format_exc())
        return {
            "status": "error",
            "message": f"Erreur lors de l'enregistrement de tous les patients dans la blockchain: {str(e)}",
            "details": {
                "error": str(e),
                "traceback": traceback.format_exc() if settings.debug else None
            }
        } 