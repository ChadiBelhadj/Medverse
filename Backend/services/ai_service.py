from typing import Dict, Any, List, Optional
from bson import ObjectId
from datetime import datetime
import logging
import os
import time
from config.database import ai_results, images, motor_db
from config.settings import settings
from utils.ai_loader import load_model, predict_with_model, get_available_models
from services.image_service import get_image_by_id
import joblib
import pandas as pd
import numpy as np
import matplotlib
matplotlib.use('Agg')  # Utiliser le backend non-interactif
import matplotlib.pyplot as plt
import seaborn as sns
import plotly.graph_objects as go
import plotly.express as px
import plotly.io as pio
from plotly.subplots import make_subplots
from matplotlib.backends.backend_agg import FigureCanvasAgg as FigureCanvas
from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, Image as ReportLabImage
from reportlab.lib.units import inch, cm
import io
import base64
import uuid
import json
from utils.diabetes_extractor import extract_diabetes_data_from_image
from utils.simple_diabetes_predictor import predict_diabetes as simple_predict_diabetes
from utils.heart_failure_extractor import extract_heart_failure_data_from_image
from utils.heart_failure_predictor import predict_heart_failure
from utils.liver_extractor import extract_liver_data_from_image
from utils.liver_predictor import predict_liver_disease
from utils.thyroid_extractor import extract_thyroid_data
from utils.thyroid_predictor import predict_thyroid_disease
from blockchain.contract_interface import MedicalRecordsContract

# Configuration du logger
logger = logging.getLogger("ai_service")

# Définir le style des graphiques
plt.style.use('ggplot')
sns.set_palette("Set2")

# Chemin vers le modèle (mis à jour)
DIABETES_MODEL_PATH = "C:/Users/bouha/OneDrive/Bureau/iaaa/diabets/best_model_random_forest.joblib"

async def analyze_image(image_id: str, model_name: str, user_id: str, anemia_model: str = "simple") -> Dict[str, Any]:
    """
    Analyse une image médicale avec un modèle IA
    
    Args:
        image_id: ID de l'image à analyser
        model_name: Nom du modèle IA à utiliser
        user_id: ID de l'utilisateur demandant l'analyse
        anemia_model: Type de modèle d'anémie à utiliser ('simple' ou 'advanced')
        
    Returns:
        Résultats de l'analyse
    """
    try:
        # Récupérer l'image
        image = await get_image_by_id(image_id)
        
        if not image:
            return {"success": False, "error": "Image non trouvée"}
            
        # Vérifier le chemin de l'image
        file_path = image.get("file_path")
        if not file_path or not os.path.exists(file_path):
            return {"success": False, "error": "Fichier image non trouvé sur le serveur"}
            
        # Si c'est le modèle d'anémie, utiliser le prédicteur approprié
        if model_name.lower() in ["anemia_model", "anemia"]:
            try:
                # Toujours utiliser le modèle d'anémie avancé
                logger.info(f"Analyse d'anémie demandée avec le modèle avancé")
                
                # Utiliser l'extracteur OCR et le prédicteur avancé
                from utils.anemia_predictor import predict_anemia as advanced_predict_anemia
                prediction_result = advanced_predict_anemia(image_path=file_path)
                
                if not prediction_result.get("success", False):
                    return {"success": False, "error": prediction_result.get("error", "Erreur d'analyse d'anémie inconnue")}
                
                # Ajouter le texte extrait
                prediction_result["extracted_text"] = image.get("extracted_text", "")
                
                # Préparer les données pour l'enregistrement dans la base de données
                result_data = {
                    "image_id": ObjectId(image_id),
                    "user_id": ObjectId(user_id),
                    "model_name": model_name,
                    "model_version": prediction_result.get("model_version", "1.0"),
                    "anemia_model": anemia_model,
                    "anemia_prediction": prediction_result.get("prediction", 0),
                    "anemia_probability": prediction_result.get("probability", 0),
                    "diagnosis": prediction_result.get("message", ""),
                    "findings": prediction_result.get("findings", {}),
                    "extracted_text": image.get("extracted_text", ""),
                    "processing_time": 0,
                    "created_at": datetime.utcnow(),
                    "doctor_validated": False,
                    "doctor_id": None,
                    "doctor_notes": None
                }
                
                # Insérer le résultat dans la base de données
                result = await ai_results.insert_one(result_data)
                
                # Mettre à jour l'image pour indiquer qu'elle a été analysée
                await images.update_one(
                    {"_id": ObjectId(image_id)},
                    {"$set": {"has_ai_analysis": True}}
                )
                
                # Récupérer le résultat créé
                created_result = await ai_results.find_one({"_id": result.inserted_id})
                
                if created_result:
                    # Convertir les ObjectId en strings
                    created_result["_id"] = str(created_result["_id"])
                    created_result["image_id"] = str(created_result["image_id"])
                    created_result["user_id"] = str(created_result["user_id"])
                    if created_result.get("doctor_id"):
                        created_result["doctor_id"] = str(created_result["doctor_id"])
                        
                    # AJOUT: Stocker le résultat d'analyse d'anémie dans la blockchain
                    try:
                        # Initialiser la connexion blockchain
                        blockchain_contract = MedicalRecordsContract()
                        
                        # Préparer les données pour la blockchain (version simplifiée)
                        patient_address = blockchain_contract.address  # Utiliser l'adresse du compte admin temporairement
                        patient_name = "Patient IA"
                        diagnosis = f"IA {model_name}: {created_result.get('diagnosis', 'N/A')}"
                        date = datetime.utcnow().strftime("%Y-%m-%d")
                        
                        # Créer un résumé JSON des résultats d'analyse
                        blockchain_data = json.dumps({
                            "model": model_name,
                            "anemia_prediction": created_result.get("anemia_prediction", 0),
                            "anemia_probability": float(created_result.get("anemia_probability", 0)),
                            "ai_result_id": created_result["_id"],
                            "findings_summary": str(created_result.get("findings", {}))[:100],  # Limiter la taille
                            "timestamp": int(time.time())
                        })
                        
                        # Enregistrer dans la blockchain
                        logger.info(f"Enregistrement du résultat d'analyse d'anémie dans la blockchain: {created_result['_id']}")
                        record_id = blockchain_contract.add_medical_record(
                            patient_address,
                            patient_name,
                            diagnosis,
                            date,
                            blockchain_data
                        )
                        
                        if record_id:
                            logger.info(f"Résultat d'analyse d'anémie enregistré dans la blockchain avec ID: {record_id}")
                            # Mettre à jour le résultat dans MongoDB avec l'ID blockchain
                            await ai_results.update_one(
                                {"_id": result.inserted_id},
                                {"$set": {"blockchain_record_id": record_id,
                                        "blockchain_tx_url": f"https://sepolia.etherscan.io/tx/{record_id}"}}
                            )
                            # Ajouter l'ID blockchain au résultat renvoyé
                            created_result["blockchain_record_id"] = record_id
                            created_result["blockchain_tx_url"] = f"https://sepolia.etherscan.io/tx/{record_id}"
                        else:
                            logger.warning("L'enregistrement blockchain a échoué")
                    except Exception as blockchain_error:
                        logger.error(f"Erreur lors de l'enregistrement blockchain: {blockchain_error}")
                        # Ne pas bloquer le processus si l'enregistrement blockchain échoue
                        
                    logger.info(f"Analyse IA (anémie) créée: {created_result['_id']} pour l'image {image_id}")
                    return {"success": True, **created_result}
                else:
                    return {"success": False, "error": "Erreur lors de l'enregistrement du résultat d'analyse"}
                    
            except Exception as anemia_error:
                logger.error(f"Erreur lors de l'analyse d'anémie: {anemia_error}")
                return {"success": False, "error": f"Erreur lors de l'analyse d'anémie: {str(anemia_error)}"}
            
        # Si c'est le modèle de diabète, utiliser l'extracteur OCR et la prédiction simplifiée
        elif model_name.lower() in ["diabetes_model", "diabets_model", "diabetic_model"]:
            try:
                # Extraire les données de diabète à partir de l'image
                logger.info(f"Extraction des données de diabète à partir de l'image {file_path}")
                diabetes_data = extract_diabetes_data_from_image(file_path)
                
                if not diabetes_data:
                    return {"success": False, "error": "Impossible d'extraire les données de diabète de l'image"}
                
                # Utiliser la fonction simple_predict_diabetes au lieu de predict_diabetes
                logger.info(f"Données extraites pour le modèle de diabète: {diabetes_data}")
                prediction_result = simple_predict_diabetes(diabetes_data)
                
                if not prediction_result.get("success", False):
                    return {"success": False, "error": prediction_result.get("error", "Erreur d'analyse inconnue")}
                
                # Enrichir les résultats
                prediction_result["findings"] = {
                    "Grossesses": diabetes_data[0],
                    "Glucose": f"{diabetes_data[1]} mg/dL",
                    "Pression artérielle": f"{diabetes_data[2]} mmHg",
                    "Épaisseur de peau": f"{diabetes_data[3]} mm",
                    "Insuline": f"{diabetes_data[4]} µU/mL",
                    "IMC": f"{diabetes_data[5]} kg/m²",
                    "Fonction pédigrée diabète": diabetes_data[6],
                    "Âge": f"{diabetes_data[7]} ans",
                    "extracted_text": image.get("extracted_text", "")
                }
                
                # Ajouter des recommandations selon le résultat
                if prediction_result.get("prediction", {}).get("class", 0) == 1:
                    # Recommandations pour les personnes diabétiques
                    prediction_result["recommendations"] = [
                        "Consultez un endocrinologue pour établir un plan de traitement",
                        "Suivez un régime alimentaire spécifique aux diabétiques",
                        "Contrôlez régulièrement votre glycémie",
                        "Pratiquez une activité physique régulière adaptée à votre condition",
                        "Envisagez un traitement médicamenteux selon prescription médicale"
                    ]
                    
                    # Diagnostic plus précis pour l'interface
                    prediction_result["diagnosis"] = "Diabète de type 2 probable"
                else:
                    # Recommandations pour les personnes non-diabétiques mais à surveiller
                    prediction_result["recommendations"] = [
                        "Maintenez une alimentation équilibrée",
                        "Pratiquez une activité physique régulière",
                        "Continuez à faire des contrôles glycémiques périodiques",
                        "Évitez la consommation excessive de sucres raffinés"
                    ]
                    
                    # Diagnostic négatif
                    prediction_result["diagnosis"] = "Pas de diabète détecté"
                
                # Générer des visualisations directement ici pour le frontend
                patient_data = {
                    "pregnancies": diabetes_data[0],
                    "glucose": diabetes_data[1],
                    "bloodpressure": diabetes_data[2],
                    "skinthickness": diabetes_data[3],
                    "insulin": diabetes_data[4],
                    "bmi": diabetes_data[5],
                    "diabetespedigreefunction": diabetes_data[6],
                    "age": diabetes_data[7]
                }
                
                # Ajouter les données de visualisation Chart.js
                chartjs_data = generate_chartjs_data(patient_data, prediction_result)
                if chartjs_data:
                    prediction_result["chartjs_data"] = chartjs_data
                    
                # Ajouter les visualisations Plotly si disponibles
                plotly_charts = generate_plotly_visualizations(patient_data, prediction_result)
                
                # Générer les nouvelles visualisations Plotly avancées
                advanced_charts = generate_advanced_plotly_visualizations(patient_data, prediction_result)
                
                # Combiner les visualisations standard et avancées
                if plotly_charts and advanced_charts:
                    plotly_charts.update(advanced_charts)
                elif advanced_charts:
                    plotly_charts = advanced_charts
                    
                # Ajouter les visualisations au résultat
                if plotly_charts:
                    prediction_result["plotly_charts"] = plotly_charts
                
                # Préparer les données pour l'enregistrement dans la base de données
                result_data = {
                    "image_id": ObjectId(image_id),
                    "user_id": ObjectId(user_id),
                    "model_name": model_name,
                    "model_version": prediction_result.get("model_version", "1.0"),
                    "prediction": prediction_result.get("prediction", {}),
                    "confidence": prediction_result.get("prediction", {}).get("confidence", 0),
                    "diagnosis": prediction_result.get("diagnosis", ""),
                    "findings": prediction_result.get("findings", {}),
                    "recommendations": prediction_result.get("recommendations", []),
                    "processing_time": 0,
                    "created_at": datetime.utcnow(),
                    "doctor_validated": False,
                    "doctor_id": None,
                    "doctor_notes": None,
                    "visualization_paths": [],
                    "chartjs_data": chartjs_data,
                    "plotly_charts": plotly_charts
                }
                
                # Insérer le résultat dans la base de données
                result = await ai_results.insert_one(result_data)
                
                # Mettre à jour l'image pour indiquer qu'elle a été analysée
                await images.update_one(
                    {"_id": ObjectId(image_id)},
                    {"$set": {"has_ai_analysis": True}}
                )
                
                # Récupérer le résultat créé
                created_result = await ai_results.find_one({"_id": result.inserted_id})
                
                if created_result:
                    # Convertir les ObjectId en strings
                    created_result["_id"] = str(created_result["_id"])
                    created_result["image_id"] = str(created_result["image_id"])
                    created_result["user_id"] = str(created_result["user_id"])
                    if created_result.get("doctor_id"):
                        created_result["doctor_id"] = str(created_result["doctor_id"])
                        
                    # AJOUT: Stocker le résultat d'analyse dans la blockchain
                    try:
                        # Initialiser la connexion blockchain
                        blockchain_contract = MedicalRecordsContract()
                        
                        # Préparer les données pour la blockchain (version simplifiée)
                        patient_address = address = blockchain_contract.address  # Utiliser l'adresse du compte admin temporairement
                        patient_name = "Patient IA"
                        diagnosis = f"IA {model_name}: {created_result.get('diagnosis', 'N/A')}"
                        date = datetime.utcnow().strftime("%Y-%m-%d")
                        
                        # Créer un résumé JSON des résultats d'analyse
                        blockchain_data = json.dumps({
                            "model": model_name,
                            "confidence": float(created_result.get("confidence", 0)),
                            "ai_result_id": created_result["_id"],
                            "findings_summary": str(created_result.get("findings", {}))[:100],  # Limiter la taille
                            "timestamp": int(time.time())
                        })
                        
                        # Enregistrer dans la blockchain
                        logger.info(f"Enregistrement du résultat d'analyse IA dans la blockchain: {created_result['_id']}")
                        record_id = blockchain_contract.add_medical_record(
                            patient_address,
                            patient_name,
                            diagnosis,
                            date,
                            blockchain_data
                        )
                        
                        if record_id:
                            logger.info(f"Résultat d'analyse IA enregistré dans la blockchain avec ID: {record_id}")
                            # Mettre à jour le résultat dans MongoDB avec l'ID blockchain
                            await ai_results.update_one(
                                {"_id": result.inserted_id},
                                {"$set": {"blockchain_record_id": record_id,
                                        "blockchain_tx_url": f"https://sepolia.etherscan.io/tx/{record_id}"}}
                            )
                            # Ajouter l'ID blockchain au résultat renvoyé
                            created_result["blockchain_record_id"] = record_id
                            created_result["blockchain_tx_url"] = f"https://sepolia.etherscan.io/tx/{record_id}"
                        else:
                            logger.warning("L'enregistrement blockchain a échoué")
                    except Exception as blockchain_error:
                        logger.error(f"Erreur lors de l'enregistrement blockchain: {blockchain_error}")
                        # Ne pas bloquer le processus si l'enregistrement blockchain échoue
                        
                    logger.info(f"Analyse IA (diabète) créée: {created_result['_id']} pour l'image {image_id}")
                    return {"success": True, "result": created_result}
                else:
                    return {"success": False, "error": "Erreur lors de l'enregistrement du résultat d'analyse"}
                    
            except Exception as diabetes_error:
                logger.error(f"Erreur lors de l'analyse du diabète: {diabetes_error}")
                return {"success": False, "error": f"Erreur lors de l'analyse du diabète: {str(diabetes_error)}"}
        
        # Si c'est le modèle d'insuffisance cardiaque, utiliser l'extracteur OCR et le prédicteur dédié
        elif model_name.lower() in ["heart_failure_model", "heart_failure", "cardiac_model"]:
            try:
                # Extraire les données d'insuffisance cardiaque à partir de l'image
                logger.info(f"Extraction des données d'insuffisance cardiaque à partir de l'image {file_path}")
                heart_failure_data = extract_heart_failure_data_from_image(file_path)
                
                if not heart_failure_data or len(heart_failure_data) == 0:
                    return {"success": False, "error": "Impossible d'extraire les données d'insuffisance cardiaque de l'image"}
                
                # Utiliser la fonction predict_heart_failure pour faire la prédiction
                logger.info(f"Données extraites pour le modèle d'insuffisance cardiaque: {heart_failure_data}")
                prediction_result = predict_heart_failure(heart_failure_data)
                
                if not prediction_result.get("success", False):
                    return {"success": False, "error": prediction_result.get("error", "Erreur d'analyse d'insuffisance cardiaque")}
                
                # Ajouter le texte extrait
                prediction_result["extracted_text"] = image.get("extracted_text", "")
                
                # Préparer les données pour l'enregistrement dans la base de données
                result_data = {
                    "image_id": ObjectId(image_id),
                    "user_id": ObjectId(user_id),
                    "model_name": model_name,
                    "model_version": prediction_result.get("model_version", "1.0"),
                    "prediction": prediction_result.get("prediction", {}),
                    "confidence": prediction_result.get("prediction", {}).get("confidence", 0),
                    "diagnosis": prediction_result.get("diagnosis", ""),
                    "findings": prediction_result.get("findings", {}),
                    "recommendations": prediction_result.get("recommendations", []),
                    "message": prediction_result.get("message", ""),
                    "input_values": prediction_result.get("input_values", {}),
                    "processing_time": 0,
                    "created_at": datetime.utcnow(),
                    "doctor_validated": False,
                    "doctor_id": None,
                    "doctor_notes": None
                }
                
                # Insérer le résultat dans la base de données
                result = await ai_results.insert_one(result_data)
                
                # Mettre à jour l'image pour indiquer qu'elle a été analysée
                await images.update_one(
                    {"_id": ObjectId(image_id)},
                    {"$set": {"has_ai_analysis": True}}
                )
                
                # Récupérer le résultat créé
                created_result = await ai_results.find_one({"_id": result.inserted_id})
                
                if created_result:
                    # Convertir les ObjectId en strings
                    created_result["_id"] = str(created_result["_id"])
                    created_result["image_id"] = str(created_result["image_id"])
                    created_result["user_id"] = str(created_result["user_id"])
                    if created_result.get("doctor_id"):
                        created_result["doctor_id"] = str(created_result["doctor_id"])
                        
                    logger.info(f"Analyse IA (insuffisance cardiaque) créée: {created_result['_id']} pour l'image {image_id}")
                    
                    # AJOUT: Stocker le résultat d'analyse d'insuffisance cardiaque dans la blockchain
                    try:
                        # Initialiser la connexion blockchain
                        blockchain_contract = MedicalRecordsContract()
                        
                        # Préparer les données pour la blockchain
                        patient_address = blockchain_contract.address  # Utiliser l'adresse du compte admin temporairement
                        patient_name = "Patient IA"
                        diagnosis = f"IA {model_name}: {created_result.get('diagnosis', 'N/A')}"
                        date = datetime.utcnow().strftime("%Y-%m-%d")
                        
                        # Créer un résumé JSON des résultats d'analyse
                        blockchain_data = json.dumps({
                            "model": model_name,
                            "heart_failure_prediction": created_result.get("prediction", {}).get("class", 0),
                            "heart_failure_probability": float(created_result.get("confidence", 0)),
                            "ai_result_id": created_result["_id"],
                            "findings_summary": str(created_result.get("findings", {}))[:100],  # Limiter la taille
                            "timestamp": int(time.time())
                        })
                        
                        # Enregistrer dans la blockchain
                        logger.info(f"Enregistrement du résultat d'analyse d'insuffisance cardiaque dans la blockchain: {created_result['_id']}")
                        record_id = blockchain_contract.add_medical_record(
                            patient_address,
                            patient_name,
                            diagnosis,
                            date,
                            blockchain_data
                        )
                        
                        if record_id:
                            logger.info(f"Résultat d'analyse d'insuffisance cardiaque enregistré dans la blockchain avec ID: {record_id}")
                            # Mettre à jour le résultat dans MongoDB avec l'ID blockchain
                            await ai_results.update_one(
                                {"_id": result.inserted_id},
                                {"$set": {"blockchain_record_id": record_id,
                                        "blockchain_tx_url": f"https://sepolia.etherscan.io/tx/{record_id}"}}
                            )
                            # Ajouter l'ID blockchain au résultat renvoyé
                            created_result["blockchain_record_id"] = record_id
                            created_result["blockchain_tx_url"] = f"https://sepolia.etherscan.io/tx/{record_id}"
                        else:
                            logger.warning("L'enregistrement blockchain a échoué")
                    except Exception as blockchain_error:
                        logger.error(f"Erreur lors de l'enregistrement blockchain pour l'insuffisance cardiaque: {blockchain_error}")
                        # Ne pas bloquer le processus si l'enregistrement blockchain échoue
                    
                    return {"success": True, **created_result}
                else:
                    return {"success": False, "error": "Erreur lors de l'enregistrement du résultat d'analyse"}
                    
            except Exception as heart_failure_error:
                logger.error(f"Erreur lors de l'analyse d'insuffisance cardiaque: {heart_failure_error}")
                return {"success": False, "error": f"Erreur lors de l'analyse d'insuffisance cardiaque: {str(heart_failure_error)}"}
        
        # Ajouter le cas du modèle de foie
        elif model_name.lower() in ["liver_model", "liver", "foie", "hepatic_model"]:
            try:
                # Extraire les données de l'image ou utiliser les données fournies
                logger.info(f"Analyse de maladie du foie demandée pour l'image: {file_path}")
                
                # Récupérer l'âge et le genre du patient des données fournies
                liver_data = {}
                
                # Vérifier si les données du foie sont fournies dans la requête
                try:
                    # Si le paramètre liver_data est fourni dans la requête
                    liver_data = locals().get('liver_data', {})
                except Exception as e:
                    logger.warning(f"Impossible de récupérer liver_data: {e}")
                
                age = liver_data.get("age", 45)  # Âge par défaut: 45 ans
                gender = liver_data.get("gender", "Male")  # Genre par défaut: Homme
                
                # Importer et utiliser notre extracteur de données hépatiques
                try:
                    from utils.liver_extractor import extract_liver_data_from_image
                    
                    # Essayer d'extraire des données de l'image
                    extracted_data = extract_liver_data_from_image(file_path)
                except Exception as e:
                    logger.warning(f"Erreur lors de l'extraction des données hépatiques: {e}")
                    extracted_data = {}
                
                # Si des données ont été extraites avec succès, utiliser ces valeurs
                # sinon utiliser des valeurs par défaut
                liver_values = {
                    "total_bilirubin": extracted_data.get("total_bilirubin", 1.0),
                    "direct_bilirubin": extracted_data.get("direct_bilirubin", 0.3),
                    "alkaline_phosphotase": extracted_data.get("alkaline_phosphotase", 290),
                    "alamine_aminotransferase": extracted_data.get("alamine_aminotransferase", 80),
                    "aspartate_aminotransferase": extracted_data.get("aspartate_aminotransferase", 75),
                    "total_protiens": extracted_data.get("total_protiens", 6.8),
                    "albumin": extracted_data.get("albumin", 3.5),
                    "albumin_globulin_ratio": extracted_data.get("albumin_globulin_ratio", 1.0)
                }
                
                # Importer et utiliser notre prédicteur de maladie du foie
                from utils.liver_predictor import predict_liver_disease
                
                # Faire la prédiction
                logger.info(f"Prédiction de maladie du foie avec âge={age}, genre={gender}, et valeurs extraites")
                prediction_result = predict_liver_disease(
                    age=age,
                    gender=gender,
                    total_bilirubin=liver_values["total_bilirubin"],
                    direct_bilirubin=liver_values["direct_bilirubin"],
                    alkaline_phosphotase=liver_values["alkaline_phosphotase"],
                    alamine_aminotransferase=liver_values["alamine_aminotransferase"],
                    aspartate_aminotransferase=liver_values["aspartate_aminotransferase"],
                    total_protiens=liver_values["total_protiens"],
                    albumin=liver_values["albumin"],
                    albumin_globulin_ratio=liver_values["albumin_globulin_ratio"]
                )
                
                # Préparer la réponse avec les résultats structurés
                formatted_result = {
                    "success": True,
                    "model_name": "liver_model",
                    "model_version": "1.0",
                    "liver_prediction": prediction_result["class"],
                    "liver_probability": prediction_result["confidence"],
                    "prediction": prediction_result,
                    "diagnosis": prediction_result["interpretation"],
                    "risk_level": prediction_result["risk_level"],
                    "risk_factors": prediction_result["risk_factors"],
                    "extracted_text": image.get("extracted_text", ""),
                    "findings": {
                        "Âge": f"{age} ans",
                        "Genre": gender,
                        "Bilirubine totale": f"{liver_values['total_bilirubin']} mg/dL",
                        "Bilirubine directe": f"{liver_values['direct_bilirubin']} mg/dL",
                        "Phosphatase alcaline": f"{liver_values['alkaline_phosphotase']} U/L",
                        "SGPT (ALT)": f"{liver_values['alamine_aminotransferase']} U/L",
                        "SGOT (AST)": f"{liver_values['aspartate_aminotransferase']} U/L",
                        "Protéines totales": f"{liver_values['total_protiens']} g/dL",
                        "Albumine": f"{liver_values['albumin']} g/dL",
                        "Ratio A/G": f"{liver_values['albumin_globulin_ratio']}"
                    }
                }
                
                # Ajouter des recommandations selon le résultat
                if prediction_result["class"] == 1:
                    # Recommandations pour les personnes avec maladie du foie
                    formatted_result["recommendations"] = [
                        "Consultez un hépatologue dès que possible",
                        "Évitez la consommation d'alcool",
                        "Suivez un régime pauvre en graisses",
                        "Effectuez des examens supplémentaires (échographie, fibroscan)",
                        "Contrôlez régulièrement vos enzymes hépatiques"
                    ]
                else:
                    # Recommandations pour les personnes sans maladie du foie
                    formatted_result["recommendations"] = [
                        "Maintenez une alimentation équilibrée",
                        "Limitez la consommation d'alcool",
                        "Faites des contrôles de routine annuels",
                        "Évitez les médicaments hépatotoxiques"
                    ]
                
                # Préparer les données pour l'enregistrement dans la base de données
                result_data = {
                    "image_id": ObjectId(image_id),
                    "user_id": ObjectId(user_id),
                    "model_name": model_name,
                    "model_version": "1.0",
                    "liver_prediction": prediction_result["class"],
                    "liver_probability": prediction_result["confidence"],
                    "diagnosis": prediction_result["interpretation"],
                    "findings": formatted_result["findings"],
                    "recommendations": formatted_result["recommendations"],
                    "risk_factors": prediction_result["risk_factors"],
                    "extracted_text": image.get("extracted_text", ""),
                    "processing_time": 0,
                    "created_at": datetime.utcnow(),
                    "doctor_validated": False,
                    "doctor_id": None,
                    "doctor_notes": None
                }
                
                # Insérer le résultat dans la base de données
                result = await ai_results.insert_one(result_data)
                
                # Mettre à jour l'image pour indiquer qu'elle a été analysée
                await images.update_one(
                    {"_id": ObjectId(image_id)},
                    {"$set": {"has_ai_analysis": True}}
                )
                
                # Récupérer le résultat créé pour le retourner
                created_result = await ai_results.find_one({"_id": result.inserted_id})
                
                if created_result:
                    # Convertir les ObjectId en strings
                    created_result["_id"] = str(created_result["_id"])
                    created_result["image_id"] = str(created_result["image_id"])
                    created_result["user_id"] = str(created_result["user_id"])
                    if created_result.get("doctor_id"):
                        created_result["doctor_id"] = str(created_result["doctor_id"])
                        
                    logger.info(f"Analyse IA (foie) créée: {created_result['_id']} pour l'image {image_id}")
                    
                    # AJOUT: Stocker le résultat d'analyse du foie dans la blockchain
                    try:
                        # Initialiser la connexion blockchain
                        blockchain_contract = MedicalRecordsContract()
                        
                        # Préparer les données pour la blockchain
                        patient_address = blockchain_contract.address  # Utiliser l'adresse du compte admin temporairement
                        patient_name = "Patient IA"
                        diagnosis = f"IA {model_name}: {formatted_result.get('diagnosis', 'N/A')}"
                        date = datetime.utcnow().strftime("%Y-%m-%d")
                        
                        # Créer un résumé JSON des résultats d'analyse
                        blockchain_data = json.dumps({
                            "model": model_name,
                            "liver_prediction": formatted_result.get("liver_prediction", 0),
                            "liver_probability": float(formatted_result.get("liver_probability", 0)),
                            "ai_result_id": created_result["_id"],
                            "risk_level": formatted_result.get("risk_level", "Inconnu"),
                            "findings_summary": str(formatted_result.get("findings", {}))[:100],  # Limiter la taille
                            "timestamp": int(time.time())
                        })
                        
                        # Enregistrer dans la blockchain
                        logger.info(f"Enregistrement du résultat d'analyse de foie dans la blockchain: {created_result['_id']}")
                        record_id = blockchain_contract.add_medical_record(
                            patient_address,
                            patient_name,
                            diagnosis,
                            date,
                            blockchain_data
                        )
                        
                        if record_id:
                            logger.info(f"Résultat d'analyse de foie enregistré dans la blockchain avec ID: {record_id}")
                            # Mettre à jour le résultat dans MongoDB avec l'ID blockchain
                            await ai_results.update_one(
                                {"_id": result.inserted_id},
                                {"$set": {"blockchain_record_id": record_id,
                                        "blockchain_tx_url": f"https://sepolia.etherscan.io/tx/{record_id}"}}
                            )
                            # Ajouter l'ID blockchain au résultat renvoyé
                            formatted_result["blockchain_record_id"] = record_id
                            formatted_result["blockchain_tx_url"] = f"https://sepolia.etherscan.io/tx/{record_id}"
                        else:
                            logger.warning("L'enregistrement blockchain a échoué")
                    except Exception as blockchain_error:
                        logger.error(f"Erreur lors de l'enregistrement blockchain pour le foie: {blockchain_error}")
                        # Ne pas bloquer le processus si l'enregistrement blockchain échoue
                    
                    # Fusionner les résultats formatés avec ceux de la base de données
                    return {"success": True, **formatted_result, "result_id": created_result["_id"]}
                else:
                    return {"success": False, "error": "Erreur lors de l'enregistrement du résultat d'analyse du foie"}
                
            except Exception as liver_error:
                logger.error(f"Erreur lors de l'analyse du foie: {liver_error}")
                return {"success": False, "error": f"Erreur lors de l'analyse du foie: {str(liver_error)}"}
                
        # Ajouter le cas du modèle de maladie thyroïdienne
        elif model_name.lower() in ["thyroid_model", "thyroid", "thyroide", "thyroïde"]:
            try:
                # Extraire les données de l'image ou utiliser les données fournies
                logger.info(f"Analyse de maladie thyroïdienne demandée pour l'image: {file_path}")
                
                # Récupérer l'âge et le genre du patient des données fournies
                thyroid_data = {}
                
                # Vérifier si les données thyroïdiennes sont fournies dans la requête
                try:
                    # Si le paramètre thyroid_data est fourni dans la requête
                    thyroid_data = locals().get('thyroid_data', {})
                except Exception as e:
                    logger.warning(f"Impossible de récupérer thyroid_data: {e}")
                
                # Importer et utiliser notre extracteur de données thyroïdiennes
                try:
                    # Essayer d'extraire des données de l'image
                    extracted_data = extract_thyroid_data(file_path)
                except Exception as e:
                    logger.warning(f"Erreur lors de l'extraction des données thyroïdiennes: {e}")
                    extracted_data = {}
                
                # Si l'extraction a échoué ou est vide, utiliser des valeurs par défaut
                if not extracted_data:
                    # Valeurs par défaut pour le test
                    extracted_data = {
                        "age": 45,
                        "sex": 1,  # Homme par défaut
                        "on thyroxine": 0,
                        "query on thyroxine": 0,
                        "on antithyroid medication": 0,
                        "sick": 0,
                        "pregnant": 0,
                        "thyroid surgery": 0,
                        "I131 treatment": 0,
                        "query hypothyroid": 0,
                        "query hyperthyroid": 0,
                        "lithium": 0,
                        "goitre": 0,
                        "tumor": 0,
                        "hypopituitary": 0,
                        "psych": 0,
                        "TSH measured": 1,
                        "TSH": 1.5,  # Valeur normale
                        "T3 measured": 1,
                        "T3": 1.2,  # Valeur normale
                        "TT4 measured": 1,
                        "TT4": 8.0,  # Valeur normale
                        "T4U measured": 1,
                        "T4U": 0.9,  # Valeur normale
                        "FTI measured": 1,
                        "FTI": 100.0,  # Valeur normale
                        "TBG measured": 0,
                        "TBG": None,
                        "referral source": "SVI"
                    }
                
                # Extraire les valeurs nécessaires pour la prédiction
                age = extracted_data.get("age", 45)
                sex = extracted_data.get("sex", 1)
                on_thyroxine = extracted_data.get("on thyroxine", 0)
                query_on_thyroxine = extracted_data.get("query on thyroxine", 0)
                on_antithyroid_medication = extracted_data.get("on antithyroid medication", 0)
                sick = extracted_data.get("sick", 0)
                pregnant = extracted_data.get("pregnant", 0)
                thyroid_surgery = extracted_data.get("thyroid surgery", 0)
                i131_treatment = extracted_data.get("I131 treatment", 0)
                query_hypothyroid = extracted_data.get("query hypothyroid", 0)
                query_hyperthyroid = extracted_data.get("query hyperthyroid", 0)
                lithium = extracted_data.get("lithium", 0)
                goitre = extracted_data.get("goitre", 0)
                tumor = extracted_data.get("tumor", 0)
                hypopituitary = extracted_data.get("hypopituitary", 0)
                psych = extracted_data.get("psych", 0)
                tsh_measured = extracted_data.get("TSH measured", 1)
                tsh = extracted_data.get("TSH", 1.5)
                t3_measured = extracted_data.get("T3 measured", 1)
                t3 = extracted_data.get("T3", 1.2)
                tt4_measured = extracted_data.get("TT4 measured", 1)
                tt4 = extracted_data.get("TT4", 8.0)
                t4u_measured = extracted_data.get("T4U measured", 1)
                t4u = extracted_data.get("T4U", 0.9)
                fti_measured = extracted_data.get("FTI measured", 1)
                fti = extracted_data.get("FTI", 100.0)
                tbg_measured = extracted_data.get("TBG measured", 0)
                tbg = extracted_data.get("TBG", None)
                
                # Faire la prédiction avec notre modèle thyroïdien
                logger.info(f"Prédiction de maladie thyroïdienne avec les données extraites")
                prediction_result = predict_thyroid_disease(
                    age, sex, on_thyroxine, query_on_thyroxine, on_antithyroid_medication,
                    sick, pregnant, thyroid_surgery, i131_treatment, query_hypothyroid,
                    query_hyperthyroid, lithium, goitre, tumor, hypopituitary, psych,
                    tsh_measured, tsh, t3_measured, t3, tt4_measured, tt4,
                    t4u_measured, t4u, fti_measured, fti, tbg_measured, tbg
                )
                
                # Préparer la réponse avec les résultats structurés
                formatted_result = {
                    "success": True,
                    "model_name": "thyroid_model",
                    "model_version": "1.0",
                    "thyroid_prediction": prediction_result["class"],
                    "thyroid_probability": prediction_result["confidence"],
                    "thyroid_type": prediction_result["thyroid_type"],
                    "prediction": prediction_result,
                    "diagnosis": prediction_result["interpretation"],
                    "risk_level": prediction_result["risk_level"],
                    "risk_factors": prediction_result["risk_factors"],
                    "extracted_text": image.get("extracted_text", ""),
                    "findings": {
                        "Âge": f"{age} ans",
                        "Genre": "Homme" if sex == 1 else "Femme",
                        "TSH": f"{tsh} mIU/L",
                        "T3": f"{t3} ng/dL",
                        "T4 Total": f"{tt4} μg/dL",
                        "T4 Libre (T4U)": f"{t4u}",
                        "FTI": f"{fti}",
                        "Antécédent chirurgie thyroïdienne": "Oui" if thyroid_surgery == 1 else "Non",
                        "Sous thyroxine": "Oui" if on_thyroxine == 1 else "Non",
                        "Sous médication antithyroïdienne": "Oui" if on_antithyroid_medication == 1 else "Non"
                    }
                }
                
                # Ajouter des recommandations selon le résultat
                if prediction_result["class"] == 1:
                    # Type d'affection thyroïdienne
                    thyroid_type = prediction_result["thyroid_type"]
                    
                    if thyroid_type == "Hypothyroïdie":
                        # Recommandations pour hypothyroïdie
                        formatted_result["recommendations"] = [
                            "Consultez un endocrinologue pour évaluation complète",
                            "Envisagez un traitement substitutif de lévothyroxine",
                            "Contrôlez régulièrement vos taux de TSH et T4",
                            "Surveillez votre poids et votre métabolisme",
                            "Suivez un régime équilibré riche en iode (sauf cas contraires)"
                        ]
                    elif thyroid_type == "Hyperthyroïdie":
                        # Recommandations pour hyperthyroïdie
                        formatted_result["recommendations"] = [
                            "Consultez un endocrinologue d'urgence",
                            "Évaluez les options thérapeutiques (antithyroïdiens, radioiode, chirurgie)",
                            "Contrôlez régulièrement vos taux hormonaux",
                            "Limitez la consommation d'aliments riches en iode",
                            "Surveillez vos symptômes cardiaques (palpitations, tachycardie)"
                        ]
                    else:
                        # Recommandations générales pour maladie thyroïdienne
                        formatted_result["recommendations"] = [
                            "Consultez un endocrinologue pour déterminer le type précis d'affection thyroïdienne",
                            "Effectuez des analyses sanguines complètes (TSH, T3, T4, anticorps)",
                            "Envisagez une échographie thyroïdienne",
                            "Suivez un régime alimentaire adapté",
                            "Évitez l'automédication avec des suppléments iodés"
                        ]
                else:
                    # Recommandations pour les personnes sans maladie thyroïdienne
                    formatted_result["recommendations"] = [
                        "Maintenez une alimentation équilibrée avec apport suffisant en iode",
                        "Effectuez un contrôle thyroïdien régulier si vous avez des antécédents familiaux",
                        "Évitez les expositions aux radiations du cou",
                        "Consultez en cas d'apparition de symptômes (fatigue inexpliquée, prise/perte de poids, intolérance à la chaleur ou au froid)"
                    ]
                
                # Préparer les données pour l'enregistrement dans la base de données
                result_data = {
                    "image_id": ObjectId(image_id),
                    "user_id": ObjectId(user_id),
                    "model_name": model_name,
                    "model_version": "1.0",
                    "thyroid_prediction": prediction_result["class"],
                    "thyroid_probability": prediction_result["confidence"],
                    "thyroid_type": prediction_result["thyroid_type"],
                    "diagnosis": prediction_result["interpretation"],
                    "findings": formatted_result["findings"],
                    "recommendations": formatted_result["recommendations"],
                    "risk_factors": prediction_result["risk_factors"],
                    "extracted_text": image.get("extracted_text", ""),
                    "processing_time": 0,
                    "created_at": datetime.utcnow(),
                    "doctor_validated": False,
                    "doctor_id": None,
                    "doctor_notes": None
                }
                
                # Insérer le résultat dans la base de données
                result = await ai_results.insert_one(result_data)
                
                # Mettre à jour l'image pour indiquer qu'elle a été analysée
                await images.update_one(
                    {"_id": ObjectId(image_id)},
                    {"$set": {"has_ai_analysis": True}}
                )
                
                # Récupérer le résultat créé pour le retourner
                created_result = await ai_results.find_one({"_id": result.inserted_id})
                
                if created_result:
                    # Convertir les ObjectId en strings
                    created_result["_id"] = str(created_result["_id"])
                    created_result["image_id"] = str(created_result["image_id"])
                    created_result["user_id"] = str(created_result["user_id"])
                    if created_result.get("doctor_id"):
                        created_result["doctor_id"] = str(created_result["doctor_id"])
                        
                    logger.info(f"Analyse IA (thyroïde) créée: {created_result['_id']} pour l'image {image_id}")
                    
                    # AJOUT: Stocker le résultat d'analyse de maladie thyroïdienne dans la blockchain
                    try:
                        # Initialiser la connexion blockchain
                        blockchain_contract = MedicalRecordsContract()
                        
                        # Préparer les données pour la blockchain
                        patient_address = blockchain_contract.address  # Utiliser l'adresse du compte admin temporairement
                        patient_name = "Patient IA"
                        diagnosis = f"IA {model_name}: {formatted_result.get('diagnosis', 'N/A')}"
                        date = datetime.utcnow().strftime("%Y-%m-%d")
                        
                        # Créer un résumé JSON des résultats d'analyse
                        blockchain_data = json.dumps({
                            "model": model_name,
                            "thyroid_prediction": formatted_result.get("thyroid_prediction", 0),
                            "thyroid_probability": float(formatted_result.get("thyroid_probability", 0)),
                            "thyroid_type": formatted_result.get("thyroid_type", ""),
                            "ai_result_id": created_result["_id"],
                            "risk_level": formatted_result.get("risk_level", "Inconnu"),
                            "findings_summary": str(formatted_result.get("findings", {}))[:100],  # Limiter la taille
                            "timestamp": int(time.time())
                        })
                        
                        # Enregistrer dans la blockchain
                        logger.info(f"Enregistrement du résultat d'analyse thyroïdienne dans la blockchain: {created_result['_id']}")
                        record_id = blockchain_contract.add_medical_record(
                            patient_address,
                            patient_name,
                            diagnosis,
                            date,
                            blockchain_data
                        )
                        
                        if record_id:
                            logger.info(f"Résultat d'analyse thyroïdienne enregistré dans la blockchain avec ID: {record_id}")
                            # Mettre à jour le résultat dans MongoDB avec l'ID blockchain
                            await ai_results.update_one(
                                {"_id": result.inserted_id},
                                {"$set": {"blockchain_record_id": record_id,
                                        "blockchain_tx_url": f"https://sepolia.etherscan.io/tx/{record_id}"}}
                            )
                            # Ajouter l'ID blockchain au résultat renvoyé
                            formatted_result["blockchain_record_id"] = record_id
                            formatted_result["blockchain_tx_url"] = f"https://sepolia.etherscan.io/tx/{record_id}"
                        else:
                            logger.warning("L'enregistrement blockchain a échoué")
                    except Exception as blockchain_error:
                        logger.error(f"Erreur lors de l'enregistrement blockchain pour la thyroïde: {blockchain_error}")
                        # Ne pas bloquer le processus si l'enregistrement blockchain échoue
                    
                    # Fusionner les résultats formatés avec ceux de la base de données
                    return {"success": True, **formatted_result, "result_id": created_result["_id"]}
                else:
                    return {"success": False, "error": "Erreur lors de l'enregistrement du résultat d'analyse thyroïdienne"}
                
            except Exception as thyroid_error:
                logger.error(f"Erreur lors de l'analyse thyroïdienne: {thyroid_error}")
                return {"success": False, "error": f"Erreur lors de l'analyse thyroïdienne: {str(thyroid_error)}"}
        
        # Si c'est un autre modèle, utiliser le chargeur de modèle générique
        else:
            try:
                # Vérifier si le modèle est disponible
                models = get_available_models()
                model_names = [m["name"] for m in models]
                
                if model_name not in model_names:
                    return {"success": False, "error": f"Modèle {model_name} non disponible"}
                
                # Utiliser le prédicteur générique
                prediction_result = predict_with_model(model_name, image_path=file_path)
                
                if not prediction_result.get("success", False):
                    return {"success": False, "error": prediction_result.get("error", "Erreur d'analyse inconnue")}
                
                # Enregistrer le résultat dans la base de données
                result_data = {
                    "image_id": ObjectId(image_id),
                    "user_id": ObjectId(user_id),
                    "model_name": model_name,
                    "model_version": prediction_result.get("model_version", "1.0"),
                    "prediction": prediction_result.get("prediction", {}),
                    "processing_time": prediction_result.get("processing_time", 0),
                    "created_at": datetime.utcnow(),
                    "doctor_validated": False,
                    "doctor_id": None,
                    "doctor_notes": None
                }
                
                # Insérer le résultat
                result = await ai_results.insert_one(result_data)
                
                # Mettre à jour l'image
                await images.update_one(
                    {"_id": ObjectId(image_id)},
                    {"$set": {"has_ai_analysis": True}}
                )
                
                # Récupérer le résultat créé
                created_result = await ai_results.find_one({"_id": result.inserted_id})
                
                if created_result:
                    # Convertir les ObjectId en strings
                    created_result["_id"] = str(created_result["_id"])
                    created_result["image_id"] = str(created_result["image_id"])
                    created_result["user_id"] = str(created_result["user_id"])
                    
                    logger.info(f"Analyse IA générique créée: {created_result['_id']} pour l'image {image_id}")
                    return {"success": True, **created_result}
                else:
                    return {"success": False, "error": "Erreur lors de l'enregistrement du résultat d'analyse"}
                    
            except Exception as e:
                logger.error(f"Erreur lors de l'analyse avec le modèle {model_name}: {e}")
                return {"success": False, "error": str(e)}
    
    except Exception as e:
        logger.error(f"Erreur générale lors de l'analyse: {e}")
        return {"success": False, "error": str(e)}

async def get_analysis_result(result_id: str) -> Dict[str, Any]:
    """
    Récupère un résultat d'analyse IA spécifique
    
    Args:
        result_id (str): ID du résultat à récupérer
        
    Returns:
        Dict: Résultat de l'analyse
    """
    try:
        # Convertir l'ID en ObjectId pour MongoDB
        result = await ai_results.find_one({"_id": ObjectId(result_id)})
        
        if not result:
            return {"success": False, "error": "Résultat d'analyse non trouvé"}
        
            # Convertir les ObjectId en strings
            result["_id"] = str(result["_id"])
            result["image_id"] = str(result["image_id"])
            result["user_id"] = str(result["user_id"])
            if result.get("doctor_id"):
                result["doctor_id"] = str(result["doctor_id"])
                
        return {"success": True, "result": result}
    except Exception as e:
        logger.error(f"Erreur lors de la récupération du résultat d'analyse: {e}")
        return {"success": False, "error": str(e)}

async def get_blockchain_analysis(blockchain_record_id: str) -> Dict[str, Any]:
    """
    Récupère un résultat d'analyse IA depuis la blockchain
    
    Args:
        blockchain_record_id (str): ID du record blockchain
        
    Returns:
        Dict: Résultat de l'analyse depuis la blockchain
    """
    try:
        # Initialiser la connexion blockchain
        blockchain_contract = MedicalRecordsContract()
        
        # Récupérer le record depuis la blockchain
        logger.info(f"Récupération du record blockchain: {blockchain_record_id}")
        blockchain_record = blockchain_contract.get_record(blockchain_record_id)
        
        if not blockchain_record:
            return {"success": False, "error": "Record blockchain non trouvé"}
        
        # Essayer de parser les données additionnelles JSON
        blockchain_data = {}
        try:
            if blockchain_record.get("additionalData"):
                blockchain_data = json.loads(blockchain_record["additionalData"])
        except json.JSONDecodeError:
            logger.warning(f"Impossible de parser les données additionnelles du record blockchain: {blockchain_record_id}")
        
        # Enrichir le record avec l'URL Etherscan
        blockchain_record["etherscan_url"] = f"https://sepolia.etherscan.io/tx/{blockchain_record_id}"
        blockchain_record["parsed_data"] = blockchain_data
        
        # Essayer de retrouver le résultat complet dans MongoDB
        mongo_result = None
        if blockchain_data.get("ai_result_id"):
            try:
                mongo_record = await ai_results.find_one({"_id": ObjectId(blockchain_data["ai_result_id"])})
                if mongo_record:
                    # Convertir les ObjectId en strings
                    mongo_record["_id"] = str(mongo_record["_id"])
                    mongo_record["image_id"] = str(mongo_record["image_id"])
                    mongo_record["user_id"] = str(mongo_record["user_id"])
                    if mongo_record.get("doctor_id"):
                        mongo_record["doctor_id"] = str(mongo_record["doctor_id"])
                    mongo_result = mongo_record
            except Exception as mongo_error:
                logger.warning(f"Erreur lors de la récupération du résultat MongoDB: {mongo_error}")
        
        return {
            "success": True, 
            "blockchain_record": blockchain_record,
            "mongo_result": mongo_result
        }
    except Exception as e:
        logger.error(f"Erreur lors de la récupération du record blockchain: {e}")
        return {"success": False, "error": str(e)}

async def get_analysis_by_image(image_id: str) -> List[Dict[str, Any]]:
    """
    Récupère les résultats d'analyse pour une image
    
    Args:
        image_id: ID de l'image
        
    Returns:
        Liste des résultats d'analyse
    """
    try:
        cursor = ai_results.find({"image_id": ObjectId(image_id)})
        cursor = cursor.sort("created_at", -1)
        
        results = []
        async for result in cursor:
            # Convertir les ObjectId en strings
            result["_id"] = str(result["_id"])
            result["image_id"] = str(result["image_id"])
            result["user_id"] = str(result["user_id"])
            if result.get("doctor_id"):
                result["doctor_id"] = str(result["doctor_id"])
                
            results.append(result)
            
        return results
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des analyses pour l'image {image_id}: {e}")
        return []

async def validate_analysis(result_id: str, doctor_id: str, validation_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Valide un résultat d'analyse par un médecin
    
    Args:
        result_id: ID du résultat à valider
        doctor_id: ID du médecin effectuant la validation
        validation_data: Données de validation (notes, validation)
        
    Returns:
        Résultat mis à jour
    """
    try:
        # Vérifier que le résultat existe
        result = await get_analysis_result(result_id)
        
        if not result:
            return {"success": False, "error": "Résultat d'analyse non trouvé"}
            
        # Préparer les données de mise à jour
        update_dict = {
            "doctor_validated": validation_data.get("doctor_validation", True),
            "doctor_id": ObjectId(doctor_id),
            "doctor_notes": validation_data.get("doctor_notes", ""),
            "updated_at": datetime.utcnow()
        }
        
        # Appliquer la mise à jour
        update_result = await ai_results.update_one(
            {"_id": ObjectId(result_id)},
            {"$set": update_dict}
        )
        
        if update_result.modified_count == 0:
            return {"success": False, "error": "Aucune modification effectuée"}
            
        # Récupérer le résultat mis à jour
        updated_result = await get_analysis_result(result_id)
        
        if updated_result:
            return {"success": True, "result": updated_result}
        else:
            return {"success": False, "error": "Erreur lors de la récupération du résultat mis à jour"}
            
    except Exception as e:
        logger.error(f"Erreur lors de la validation de l'analyse {result_id}: {e}")
        return {"success": False, "error": str(e)}

async def get_ai_model_list() -> Dict[str, Any]:
    """
    Récupère la liste des modèles IA disponibles
    
    Returns:
        Dict: Liste des modèles disponibles
    """
    try:
        # Liste des modèles supportés
        models = [
            {
                "id": "anemia_model",
                "name": "Anémie",
                "description": "Détecte l'anémie à partir d'analyses sanguines",
                "icon": "blood_drop",
                "status": "active"
            },
            {
                "id": "diabetes_model",
                "name": "Diabète",
                "description": "Analyse le risque de diabète à partir de données cliniques",
                "icon": "glucose",
                "status": "active"
            },
            {
                "id": "heart_failure_model",
                "name": "Insuffisance Cardiaque",
                "description": "Évalue le risque d'insuffisance cardiaque à partir de données cliniques",
                "icon": "heart",
                "status": "active"
            },
            {
                "id": "liver_model",
                "name": "Maladie du Foie",
                "description": "Évalue le risque de maladie du foie à partir de données cliniques",
                "icon": "liver",
                "status": "active"
            },
            {
                "id": "thyroid_model",
                "name": "Maladie Thyroïdienne",
                "description": "Analyse le risque de maladie thyroïdienne à partir de données cliniques",
                "icon": "thyroid",
                "status": "active"
            }
        ]
        
        return {"success": True, "models": models}
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des modèles: {e}")
        return {"success": False, "error": f"Erreur: {str(e)}"}

async def predict_diabetes(patient_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Prédit si un patient est diabétique en utilisant le modèle Random Forest
    
    Args:
        patient_data: Données du patient contenant les facteurs de risque
        
    Returns:
        Résultat de la prédiction
    """
    try:
        # Chemin vers le modèle (utiliser la variable globale)
        model_path = DIABETES_MODEL_PATH
        
        # Vérifier si le fichier existe
        if not os.path.exists(model_path):
            return {
                "success": False,
                "error": f"Modèle non trouvé à l'emplacement {model_path}"
            }
        
        # Charger le modèle
        model = joblib.load(model_path)
        
        # Préparer les données pour la prédiction
        # Les colonnes attendues par le modèle
        required_features = [
            'Pregnancies', 'Glucose', 'BloodPressure', 'SkinThickness', 
            'Insulin', 'BMI', 'DiabetesPedigreeFunction', 'Age'
        ]
        
        # Créer un dataframe avec les données du patient
        input_data = {}
        for feature in required_features:
            # Vérifier si la feature est dans les données fournies
            if feature.lower() in patient_data:
                input_data[feature] = patient_data[feature.lower()]
            else:
                return {
                    "success": False,
                    "error": f"Donnée manquante: {feature}"
                }
        
        # Créer le dataframe pour la prédiction
        df = pd.DataFrame([input_data])
        
        # Effectuer la prédiction
        prediction = model.predict(df)[0]
        probability = model.predict_proba(df)[0]
        
        # Créer le rapport de prédiction
        report = {
            "success": True,
            "prediction": int(prediction),
            "probability": {
                "not_diabetic": float(probability[0]),
                "diabetic": float(probability[1])
            },
            "patient_data": patient_data,
            "model_info": {
                "name": "Random Forest Classifier",
                "version": "1.0",
                "features_used": required_features
            },
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Générer des visualisations
        visualizations = generate_diabetes_visualizations(patient_data, report)
        if visualizations.get("success", False):
            report["visualizations"] = {
                "paths": visualizations.get("visualization_paths", []),
                "base64": visualizations.get("visualization_base64", {})
            }
        
        # Générer les visualisations Plotly originales
        plotly_charts = generate_plotly_visualizations(patient_data, report)
        if plotly_charts:
            report["plotly_charts"] = plotly_charts
        
        # Ajouter les données Chart.js
        chartjs_data = generate_chartjs_data(patient_data, report)
        if chartjs_data:
            report["chartjs_data"] = chartjs_data
        
        # Générer les NOUVELLES visualisations avancées
        advanced_charts = generate_advanced_plotly_visualizations(patient_data, report)
        if advanced_charts:
            if "plotly_charts" not in report:
                report["plotly_charts"] = {}
                
            # Ajouter les nouvelles visualisations au dictionnaire existant
            report["plotly_charts"].update(advanced_charts)
        
        # Sauvegarder le résultat (MongoDB + blockchain)
        await save_prediction_result(report, patient_data)
        
        return report
        
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction du diabète: {e}")
        return {
            "success": False,
            "error": str(e)
        }

async def generate_diabetes_report(patient_data: Dict[str, Any], doctor_info: Dict[str, Any]) -> Dict[str, Any]:
    """
    Génère un rapport de prédiction de diabète complet
    
    Args:
        patient_data: Données du patient
        doctor_info: Informations sur le médecin
        
    Returns:
        Rapport complet
    """
    try:
        # Effectuer la prédiction
        prediction_result = await predict_diabetes(patient_data)
        
        if not prediction_result.get("success", False):
            return prediction_result
            
        # Créer le rapport complet
        report = {
            "report_type": "Analyse de risque de diabète",
            "hospital": doctor_info.get("hospital", "Centre Hospitalier Universitaire"),
            "date": datetime.now().strftime("%d/%m/%Y"),
            "patient_info": {
                "name": patient_data.get("name", ""),
                "id": patient_data.get("id", ""),
                "age": patient_data.get("age", 0),
                "gender": patient_data.get("gender", "")
            },
            "doctor_info": {
                "name": doctor_info.get("name", ""),
                "id": doctor_info.get("id", ""),
                "speciality": doctor_info.get("speciality", "Endocrinologie")
            },
            "prediction_results": prediction_result,
            "risk_factors": {
                "pregnancies": patient_data.get("pregnancies", 0),
                "glucose": patient_data.get("glucose", 0),
                "blood_pressure": patient_data.get("bloodpressure", 0),
                "skin_thickness": patient_data.get("skinthickness", 0),
                "insulin": patient_data.get("insulin", 0),
                "bmi": patient_data.get("bmi", 0),
                "diabetes_pedigree_function": patient_data.get("diabetespedigreefunction", 0),
                "age": patient_data.get("age", 0)
            },
            "recommendation": get_recommendation(prediction_result),
            "created_at": datetime.utcnow().isoformat()
        }
        
        # Stocker le rapport dans la base de données si nécessaire
        # Pour l'instant, on le retourne directement
        return {
            "success": True,
            "report": report
        }
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération du rapport: {e}")
        return {
            "success": False,
            "error": str(e)
        }
        
def get_recommendation(prediction_result: Dict[str, Any]) -> str:
    """
    Génère une recommandation basée sur les résultats de prédiction
    
    Args:
        prediction_result: Résultat de la prédiction
        
    Returns:
        Recommandation textuelle
    """
    if prediction_result.get("prediction") == 1:
        probability = prediction_result.get("probability", {}).get("diabetic", 0)
        
        if probability > 0.8:
            return "Risque élevé de diabète. Un suivi médical urgent et des tests supplémentaires sont fortement recommandés."
        elif probability > 0.6:
            return "Risque modéré à élevé de diabète. Un suivi médical régulier et des changements de mode de vie sont recommandés."
        else:
            return "Risque modéré de diabète. Des changements de mode de vie et un suivi régulier sont conseillés."
    else:
        return "Faible risque de diabète. Maintenir un mode de vie sain et effectuer des contrôles réguliers."

async def generate_diabetes_pdf_report(patient_data: Dict[str, Any], doctor_info: Dict[str, Any], prediction_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Génère un rapport PDF amélioré pour la prédiction de diabète
    
    Args:
        patient_data: Données du patient
        doctor_info: Informations sur le médecin
        prediction_result: Résultat de la prédiction
        
    Returns:
        Chemin du fichier PDF généré
    """
    try:
        # Créer un identifiant unique pour le rapport
        report_id = str(uuid.uuid4())
        
        # Créer le dossier de rapports s'il n'existe pas
        reports_dir = os.path.join(settings.uploads_dir, "reports")
        os.makedirs(reports_dir, exist_ok=True)
        
        # Définir le chemin du fichier PDF
        pdf_filename = f"diabetes_report_{report_id}.pdf"
        pdf_path = os.path.join(reports_dir, pdf_filename)
        
        # Créer un buffer pour le PDF
        buffer = io.BytesIO()
        
        # Créer le document PDF
        doc = SimpleDocTemplate(buffer, pagesize=A4, 
                               rightMargin=72, leftMargin=72,
                               topMargin=72, bottomMargin=72)
        
        # Définir les styles
        styles = getSampleStyleSheet()
        title_style = styles['Title']
        heading_style = styles['Heading1']
        subheading_style = styles['Heading2']
        normal_style = styles['Normal']
        
        # Créer des styles personnalisés
        styles.add(ParagraphStyle(
            name='HeaderStyle',
            parent=styles['Normal'],
            fontSize=10,
            textColor=colors.gray
        ))
        
        styles.add(ParagraphStyle(
            name='RecommendationStyle',
            parent=styles['Normal'],
            fontSize=12,
            textColor=colors.blue,
            backColor=colors.lightgrey,
            borderColor=colors.blue,
            borderWidth=1,
            borderPadding=5,
            borderRadius=5,
            spaceBefore=10,
            spaceAfter=10
        ))
        
        styles.add(ParagraphStyle(
            name='ExplanationStyle',
            parent=styles['Normal'],
            fontSize=11,
            textColor=colors.black,
            backColor=colors.lavender,
            borderColor=colors.purple,
            borderWidth=0.5,
            borderPadding=3,
            borderRadius=3,
            spaceBefore=6,
            spaceAfter=6
        ))
        
        styles.add(ParagraphStyle(
            name='ImportantStyle',
            parent=styles['Normal'],
            fontSize=12,
            textColor=colors.red,
            fontName='Helvetica-Bold'
        ))
        
        # Initialiser la liste des éléments du document
        elements = []
        
        # Ajouter l'en-tête du rapport
        elements.append(Paragraph(f"Rapport d'Analyse de Risque de Diabète", title_style))
        elements.append(Spacer(1, 20))
        
        # Ajouter les informations de l'hôpital et la date
        elements.append(Paragraph(f"Hôpital: {doctor_info.get('hospital', 'Centre Hospitalier Universitaire')}", styles['HeaderStyle']))
        elements.append(Paragraph(f"Date: {datetime.now().strftime('%d/%m/%Y')}", styles['HeaderStyle']))
        elements.append(Paragraph(f"Référence: MED-{report_id[:8]}", styles['HeaderStyle']))
        elements.append(Spacer(1, 20))
        
        # Ajouter un résumé des résultats
        prediction = prediction_result.get("prediction", 0)
        probability_diabetic = prediction_result.get("probability", {}).get("diabetic", 0)
        
        if prediction == 1:
            result_color = colors.red
            result_text = "RISQUE ÉLEVÉ DE DIABÈTE"
        else:
            result_color = colors.green
            result_text = "RISQUE FAIBLE DE DIABÈTE"
        
        summary_style = ParagraphStyle(
            'SummaryStyle',
            parent=styles['Normal'],
            fontSize=16,
            alignment=1,  # Centered
            textColor=result_color,
            fontName='Helvetica-Bold',
            backColor=colors.lightgrey,
            borderColor=result_color,
            borderWidth=2,
            borderPadding=10,
            borderRadius=5,
            spaceBefore=10,
            spaceAfter=20
        )
        
        elements.append(Paragraph(f"{result_text} ({probability_diabetic:.1%})", summary_style))
        elements.append(Spacer(1, 10))
        
        # Ajouter les informations du patient
        elements.append(Paragraph("Informations du Patient", heading_style))
        elements.append(Spacer(1, 10))
        
        patient_info = [
            ["Nom", patient_data.get("name", "")],
            ["ID", patient_data.get("id", "")],
            ["Âge", f"{patient_data.get('age', 0)} ans"],
            ["Genre", patient_data.get("gender", "")]
        ]
        
        t = Table(patient_info, colWidths=[120, 300])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.darkblue),
            ('ALIGN', (0, 0), (0, -1), 'LEFT'),
            ('ALIGN', (1, 0), (1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('GRID', (0, 0), (-1, -1), 1, colors.lightgrey)
        ]))
        elements.append(t)
        elements.append(Spacer(1, 20))
        
        # Ajouter les informations du médecin
        elements.append(Paragraph("Médecin Référent", heading_style))
        elements.append(Spacer(1, 10))
        
        doctor_info_table = [
            ["Nom", doctor_info.get("name", "")],
            ["ID", doctor_info.get("id", "")],
            ["Spécialité", doctor_info.get("speciality", "Endocrinologie")]
        ]
        
        t = Table(doctor_info_table, colWidths=[120, 300])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.darkblue),
            ('ALIGN', (0, 0), (0, -1), 'LEFT'),
            ('ALIGN', (1, 0), (1, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
            ('TOPPADDING', (0, 0), (-1, -1), 5),
            ('GRID', (0, 0), (-1, -1), 1, colors.lightgrey)
        ]))
        elements.append(t)
        elements.append(Spacer(1, 20))
        
        # Ajouter les résultats de la prédiction détaillés
        elements.append(Paragraph("Résultats de l'Analyse", heading_style))
        elements.append(Spacer(1, 10))
        
        elements.append(Paragraph("L'analyse des facteurs de risque a été réalisée à l'aide d'un modèle d'intelligence artificielle basé sur Random Forest. Ce modèle a été entraîné sur une base de données de patients pour prédire le risque de diabète.", normal_style))
        elements.append(Spacer(1, 10))
        
        # Afficher les probabilités
        probability_data = [
            ["Probabilité", "Valeur"],
            ["Non Diabétique", f"{prediction_result.get('probability', {}).get('not_diabetic', 0):.2%}"],
            ["Diabétique", f"{prediction_result.get('probability', {}).get('diabetic', 0):.2%}"]
        ]
        
        t = Table(probability_data, colWidths=[200, 200])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.darkblue),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('BACKGROUND', (0, 1), (0, -1), colors.lightgrey),
            ('BACKGROUND', (1, 1), (1, 1), colors.lightgreen),
            ('BACKGROUND', (1, 2), (1, 2), colors.lightcoral),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('ALIGN', (1, 1), (1, -1), 'CENTER'),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 15))
        
        # Ajouter une explication des résultats
        if prediction == 1:
            explanation_text = f"""
            <b>Interprétation:</b> Avec une probabilité de {probability_diabetic:.1%}, le modèle indique un risque significatif de diabète. 
            Cette prédiction est basée sur plusieurs facteurs de risque présentés dans les graphiques ci-dessous. 
            Il est recommandé de réaliser des tests sanguins supplémentaires pour confirmer ce diagnostic.
            """
        else:
            explanation_text = f"""
            <b>Interprétation:</b> Avec une probabilité de diabète de seulement {probability_diabetic:.1%}, le modèle suggère un risque actuellement faible. 
            Cependant, certains facteurs de risque peuvent nécessiter une surveillance, comme détaillé dans les graphiques ci-dessous.
            Un suivi périodique est recommandé pour détecter tout changement.
            """
            
        elements.append(Paragraph(explanation_text, styles['ExplanationStyle']))
        elements.append(Spacer(1, 15))
        
        # Ajouter les visualisations si disponibles
        if prediction_result.get("visualizations", {}).get("paths"):
            elements.append(Paragraph("Visualisation des Résultats", heading_style))
            elements.append(Spacer(1, 10))
            
            # Ajouter le graphique de prédiction
            prediction_chart_path = prediction_result.get("visualizations", {}).get("paths", [])[0] if len(prediction_result.get("visualizations", {}).get("paths", [])) > 0 else None
            if prediction_chart_path and os.path.exists(prediction_chart_path):
                img = ReportLabImage(prediction_chart_path, width=400, height=300)
                elements.append(img)
                elements.append(Spacer(1, 10))
                elements.append(Paragraph("<i>Figure 1: Probabilité de diabète basée sur l'analyse des facteurs de risque.</i>", normal_style))
                elements.append(Spacer(1, 20))
            
            # Ajouter le graphique radar des facteurs de risque
            risk_factors_chart_path = prediction_result.get("visualizations", {}).get("paths", [])[1] if len(prediction_result.get("visualizations", {}).get("paths", [])) > 1 else None
            if risk_factors_chart_path and os.path.exists(risk_factors_chart_path):
                img = ReportLabImage(risk_factors_chart_path, width=400, height=300)
                elements.append(img)
                elements.append(Spacer(1, 10))
                elements.append(Paragraph("<i>Figure 2: Comparaison des facteurs de risque du patient par rapport aux valeurs de référence.</i>", normal_style))
                elements.append(Spacer(1, 20))
            
            # Ajouter le graphique en barres
            comparison_chart_path = prediction_result.get("visualizations", {}).get("paths", [])[2] if len(prediction_result.get("visualizations", {}).get("paths", [])) > 2 else None
            if comparison_chart_path and os.path.exists(comparison_chart_path):
                img = ReportLabImage(comparison_chart_path, width=450, height=300)
                elements.append(img)
                elements.append(Spacer(1, 10))
                elements.append(Paragraph("<i>Figure 3: Comparaison détaillée des valeurs individuelles par rapport aux références.</i>", normal_style))
                elements.append(Spacer(1, 20))
        
        # Ajouter les facteurs de risque
        elements.append(Paragraph("Facteurs de Risque Analysés", heading_style))
        elements.append(Spacer(1, 10))
        
        risk_factors = [
            ["Facteur", "Valeur", "Unité", "Interprétation"],
            ["Grossesses", str(patient_data.get("pregnancies", 0)), "", get_factor_interpretation("pregnancies", patient_data.get("pregnancies", 0))],
            ["Glucose", str(patient_data.get("glucose", 0)), "mg/dL", get_factor_interpretation("glucose", patient_data.get("glucose", 0))],
            ["Pression Art.", str(patient_data.get("bloodpressure", 0)), "mmHg", get_factor_interpretation("bloodpressure", patient_data.get("bloodpressure", 0))],
            ["Épaisseur Peau", str(patient_data.get("skinthickness", 0)), "mm", get_factor_interpretation("skinthickness", patient_data.get("skinthickness", 0))],
            ["Insuline", str(patient_data.get("insulin", 0)), "µU/mL", get_factor_interpretation("insulin", patient_data.get("insulin", 0))],
            ["IMC", str(patient_data.get("bmi", 0)), "kg/m²", get_factor_interpretation("bmi", patient_data.get("bmi", 0))],
            ["Fonction Pédigrée", str(patient_data.get("diabetespedigreefunction", 0)), "", get_factor_interpretation("diabetespedigreefunction", patient_data.get("diabetespedigreefunction", 0))],
            ["Âge", str(patient_data.get("age", 0)), "ans", get_factor_interpretation("age", patient_data.get("age", 0))]
        ]
        
        t = Table(risk_factors, colWidths=[100, 60, 60, 210])
        t.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.darkblue),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, 0), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('BACKGROUND', (0, 1), (0, -1), colors.lightgrey),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
            ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
            ('ALIGN', (1, 1), (2, -1), 'CENTER'),
            ('FONTSIZE', (3, 1), (3, -1), 8),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 20))
        
        # Ajouter la recommandation
        elements.append(Paragraph("Recommandations Médicales", heading_style))
        elements.append(Spacer(1, 10))
        
        recommendation = get_recommendation(prediction_result)
        elements.append(Paragraph(recommendation, styles['RecommendationStyle']))
        elements.append(Spacer(1, 15))
        
        # Ajouter des recommandations spécifiques
        if prediction == 1:
            elements.append(Paragraph("Actions recommandées:", subheading_style))
            recommendations = [
                "Consulter un endocrinologue dans les plus brefs délais",
                "Effectuer un test de glycémie à jeun et un test d'hémoglobine glyquée (HbA1c)",
                "Surveiller quotidiennement votre glycémie",
                "Adopter un régime alimentaire adapté aux diabétiques",
                "Pratiquer une activité physique régulière (30 minutes par jour minimum)",
                "Limiter la consommation de sucres rapides et d'alcool"
            ]
        else:
            elements.append(Paragraph("Actions préventives recommandées:", subheading_style))
            recommendations = [
                "Effectuer un bilan glycémique annuel",
                "Maintenir une alimentation équilibrée riche en fibres et pauvre en sucres raffinés",
                "Pratiquer une activité physique régulière (150 minutes par semaine)",
                "Maintenir un poids santé (IMC entre 18.5 et 25)",
                "Limiter la consommation d'alcool",
                "Consulter votre médecin en cas d'apparition de symptômes (soif excessive, fatigue, mictions fréquentes)"
            ]
        
        for rec in recommendations:
            elements.append(Paragraph(f"• {rec}", normal_style))
        
        elements.append(Spacer(1, 20))
        
        # Ajouter des informations sur le modèle
        elements.append(Paragraph("Informations sur le Modèle", subheading_style))
        elements.append(Spacer(1, 5))
        
        model_info = f"""
        Ce rapport a été généré à l'aide d'un modèle d'apprentissage automatique de type Random Forest (version {prediction_result.get('model_info', {}).get('version', '1.0')}). 
        Le modèle a été entraîné sur la base de données Pima Indians Diabetes avec une précision de 85% et une spécificité de 88%. 
        <b>Important :</b> Ce rapport est un outil d'aide à la décision et ne remplace pas un diagnostic médical professionnel.
        """
        
        elements.append(Paragraph(model_info, normal_style))
        elements.append(Spacer(1, 20))
        
        # Ajouter un pied de page
        elements.append(Paragraph("Ce rapport a été généré automatiquement par le système Medical AI Platform.", styles['HeaderStyle']))
        elements.append(Paragraph(f"Généré le {datetime.now().strftime('%d/%m/%Y à %H:%M:%S')} • Référence: MED-{report_id[:8]}", styles['HeaderStyle']))
        
        # Construire le document
        doc.build(elements)
        
        # Récupérer le contenu du buffer et l'écrire dans le fichier
        pdf_data = buffer.getvalue()
        buffer.close()
        
        with open(pdf_path, 'wb') as f:
            f.write(pdf_data)
        
        # URL pour accéder au rapport via le navigateur
        report_url = f"/uploads/reports/{pdf_filename}"
        
        return {
            "success": True,
            "report_id": report_id,
            "report_path": pdf_path,
            "report_url": report_url,
            "created_at": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération du rapport PDF: {e}")
        return {
            "success": False,
            "error": str(e)
        }

def get_factor_interpretation(factor_name: str, value: Any) -> str:
    """
    Génère une interprétation pour un facteur de risque spécifique
    
    Args:
        factor_name: Nom du facteur
        value: Valeur du facteur
        
    Returns:
        Interprétation textuelle
    """
    interpretations = {
        "pregnancies": {
            "ranges": [(0, 0, "Non applicable ou aucune grossesse."), 
                      (1, 3, "Nombre de grossesses normal."),
                      (4, 6, "Nombre modéré de grossesses, facteur légèrement élevé."),
                      (7, float('inf'), "Nombre élevé de grossesses, facteur de risque significatif.")],
        },
        "glucose": {
            "ranges": [(0, 70, "Niveau de glucose bas, risque d'hypoglycémie."),
                      (70, 99, "Niveau de glucose normal."),
                      (100, 125, "Prédiabète - glycémie à jeun altérée."),
                      (126, float('inf'), "Niveau élevé suggérant un diabète.")],
        },
        "bloodpressure": {
            "ranges": [(0, 60, "Pression artérielle basse, possible hypotension."),
                      (60, 80, "Pression artérielle normale."),
                      (81, 90, "Pression artérielle légèrement élevée."),
                      (91, float('inf'), "Hypertension, facteur de risque cardiovasculaire.")],
        },
        "skinthickness": {
            "ranges": [(0, 15, "Épaisseur du pli cutané basse."),
                      (16, 25, "Épaisseur du pli cutané normale."),
                      (26, 40, "Épaisseur du pli cutané élevée, possible surpoids."),
                      (41, float('inf'), "Épaisseur du pli cutané très élevée, possible obésité.")],
        },
        "insulin": {
            "ranges": [(0, 16, "Niveau d'insuline bas ou à jeun."),
                      (16, 166, "Niveau d'insuline normal."),
                      (167, 300, "Résistance à l'insuline possible."),
                      (301, float('inf'), "Résistance à l'insuline significative.")],
        },
        "bmi": {
            "ranges": [(0, 18.5, "Sous-poids, IMC inférieur à la normale."),
                      (18.5, 24.9, "IMC normal."),
                      (25, 29.9, "Surpoids, facteur de risque modéré."),
                      (30, float('inf'), "Obésité, facteur de risque significatif.")],
        },
        "diabetespedigreefunction": {
            "ranges": [(0, 0.2, "Faible prédisposition génétique au diabète."),
                      (0.2, 0.5, "Prédisposition génétique moyenne."),
                      (0.5, 1, "Prédisposition génétique élevée."),
                      (1, float('inf'), "Forte prédisposition génétique au diabète.")],
        },
        "age": {
            "ranges": [(0, 30, "Jeune âge, risque généralement plus faible."),
                      (30, 45, "Âge moyen, risque modéré."),
                      (45, 60, "Risque accru lié à l'âge."),
                      (60, float('inf'), "Âge avancé, facteur de risque significatif.")],
        }
    }
    
    if factor_name in interpretations:
        for min_val, max_val, text in interpretations[factor_name]["ranges"]:
            if min_val <= float(value) <= max_val:
                return text
    
    return "Valeur non interprétable."

def generate_diabetes_visualizations(patient_data: Dict[str, Any], prediction_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Génère des visualisations pour l'analyse du diabète
    
    Args:
        patient_data: Données du patient
        prediction_result: Résultat de la prédiction
        
    Returns:
        Dictionnaire contenant les chemins des visualisations générées et les images en base64
    """
    try:
        # Créer le dossier de visualisations s'il n'existe pas
        visualization_dir = os.path.join(settings.uploads_dir, "visualizations")
        os.makedirs(visualization_dir, exist_ok=True)
        
        # Générer un ID unique pour les visualisations
        visualization_id = str(uuid.uuid4())
        
        # Liste pour stocker les chemins des visualisations
        visualization_paths = []
        visualization_base64 = {}
        
        # 1. Graphique en anneau pour la prédiction
        fig1 = plt.figure(figsize=(10, 6))
        ax1 = fig1.add_subplot(111)
        
        # Données pour le graphique en anneau
        prediction = prediction_result.get("prediction", 0)
        probability_diabetic = prediction_result.get("probability", {}).get("diabetic", 0)
        probability_not_diabetic = prediction_result.get("probability", {}).get("not_diabetic", 0)
        
        # Créer le graphique en anneau
        labels = ['Diabétique', 'Non-Diabétique']
        sizes = [probability_diabetic, probability_not_diabetic]
        colors = ['#FF6B6B', '#4ECDC4']
        explode = (0.1, 0) if prediction == 1 else (0, 0.1)
        
        wedges, texts, autotexts = ax1.pie(sizes, explode=explode, labels=labels, colors=colors,
                autopct='%1.1f%%', shadow=True, startangle=90, wedgeprops=dict(width=0.5))
        
        # Personnaliser le texte
        for autotext in autotexts:
            autotext.set_fontsize(12)
            autotext.set_weight('bold')
        
        ax1.set_title('Probabilité de Diabète vs Non-Diabète', fontsize=16, fontweight='bold')
        
        # Sauvegarder le graphique
        pie_chart_path = os.path.join(visualization_dir, f"diabetes_prediction_{visualization_id}.png")
        fig1.savefig(pie_chart_path, dpi=100, bbox_inches='tight', transparent=False)
        visualization_paths.append(pie_chart_path)
        
        # Convertir en base64 pour l'affichage direct dans le navigateur
        buffer = io.BytesIO()
        fig1.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
        buffer.seek(0)
        img_str = base64.b64encode(buffer.read()).decode('utf-8')
        visualization_base64['prediction_chart'] = f"data:image/png;base64,{img_str}"
        plt.close(fig1)
        
        # 2. Graphique radar pour les facteurs de risque
        fig2 = plt.figure(figsize=(10, 8))
        ax2 = fig2.add_subplot(111, polar=True)
        
        # Définir les facteurs de risque et leurs références
        categories = ['Grossesses', 'Glucose', 'Pression Art.', 'Épaisseur Peau', 
                     'Insuline', 'IMC', 'Fonction Pédigrée', 'Âge']
        
        # Valeurs de référence (valeurs moyennes pour les diabétiques)
        reference_values = [3.8, 140, 70, 23, 80, 30, 0.5, 50]
        
        # Valeurs du patient
        patient_values = [
            patient_data.get("pregnancies", 0),
            patient_data.get("glucose", 0),
            patient_data.get("bloodpressure", 0),
            patient_data.get("skinthickness", 0),
            patient_data.get("insulin", 0),
            patient_data.get("bmi", 0),
            patient_data.get("diabetespedigreefunction", 0),
            patient_data.get("age", 0)
        ]
        
        # Normaliser les valeurs pour le graphique radar
        normalized_ref = []
        normalized_patient = []
        
        for i, (ref, pat) in enumerate(zip(reference_values, patient_values)):
            if ref > 0:
                normalized_ref.append(1.0)  # La référence est toujours à 1.0
                normalized_patient.append(pat / ref)
            else:
                normalized_ref.append(1.0)
                normalized_patient.append(1.0 if pat == 0 else 2.0)
        
        # Ajouter le premier point à la fin pour fermer le graphique
        normalized_ref.append(normalized_ref[0])
        normalized_patient.append(normalized_patient[0])
        categories.append(categories[0])
        
        # Définir les angles pour le graphique radar
        angles = np.linspace(0, 2*np.pi, len(categories), endpoint=False).tolist()
        angles += angles[:1]  # Fermer le graphique
        
        # Tracer le graphique radar
        ax2.fill(angles, normalized_patient, color='#FF9F1C', alpha=0.25)
        ax2.plot(angles, normalized_patient, color='#FF9F1C', linewidth=2, label='Patient')
        
        ax2.fill(angles, normalized_ref, color='#2EC4B6', alpha=0.25)
        ax2.plot(angles, normalized_ref, color='#2EC4B6', linewidth=2, label='Référence')
        
        # Configurer le graphique
        ax2.set_xticks(angles[:-1])
        ax2.set_xticklabels(categories[:-1], fontsize=12)
        ax2.set_yticks([0.5, 1, 1.5, 2])
        ax2.set_yticklabels(['50%', '100%', '150%', '200%'])
        ax2.grid(True)
        
        plt.title('Facteurs de Risque par Rapport à la Référence', fontsize=16, fontweight='bold', pad=20)
        plt.legend(loc='upper right', bbox_to_anchor=(0.1, 0.1))
        
        # Sauvegarder le graphique
        radar_chart_path = os.path.join(visualization_dir, f"diabetes_risk_factors_{visualization_id}.png")
        fig2.savefig(radar_chart_path, dpi=100, bbox_inches='tight')
        visualization_paths.append(radar_chart_path)
        
        # Convertir en base64
        buffer = io.BytesIO()
        fig2.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
        buffer.seek(0)
        img_str = base64.b64encode(buffer.read()).decode('utf-8')
        visualization_base64['risk_factors_chart'] = f"data:image/png;base64,{img_str}"
        plt.close(fig2)
        
        # 3. Graphique en barres pour comparer les facteurs individuels
        fig3 = plt.figure(figsize=(12, 8))
        ax3 = fig3.add_subplot(111)
        
        # Valeurs pour le graphique en barres
        x = np.arange(len(categories[:-1]))  # Positions des barres (sans le point répété)
        width = 0.35  # Largeur des barres
        
        # Créer les barres
        rects1 = ax3.bar(x - width/2, patient_values, width, label='Patient', color='#FF9F1C')
        rects2 = ax3.bar(x + width/2, reference_values, width, label='Référence', color='#2EC4B6')
        
        # Ajouter les étiquettes et la légende
        ax3.set_xlabel('Facteurs', fontsize=14)
        ax3.set_ylabel('Valeurs', fontsize=14)
        ax3.set_title('Comparaison des Facteurs', fontsize=16, fontweight='bold')
        ax3.set_xticks(x)
        ax3.set_xticklabels(categories[:-1], rotation=45, ha='right')
        ax3.legend()
        
        # Fixer les limites de l'axe Y pour toujours montrer jusqu'à 100%
        ax3.set_ylim(0, max(max(patient_values), max(reference_values)) * 1.1)
        
        fig3.tight_layout()
        
        # Sauvegarder le graphique
        bar_chart_path = os.path.join(visualization_dir, f"diabetes_factors_comparison_{visualization_id}.png")
        fig3.savefig(bar_chart_path, dpi=100, bbox_inches='tight')
        visualization_paths.append(bar_chart_path)
        
        # Convertir en base64
        buffer = io.BytesIO()
        fig3.savefig(buffer, format='png', dpi=100, bbox_inches='tight')
        buffer.seek(0)
        img_str = base64.b64encode(buffer.read()).decode('utf-8')
        visualization_base64['factors_comparison_chart'] = f"data:image/png;base64,{img_str}"
        plt.close(fig3)
        
        return {
            "success": True,
            "visualization_id": visualization_id,
            "visualization_paths": visualization_paths,
            "visualization_base64": visualization_base64
        }
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération des visualisations: {e}")
        return {
            "success": False,
            "error": str(e)
        }

async def generate_diabetes_report_with_pdf(patient_data: Dict[str, Any], doctor_info: Dict[str, Any]) -> Dict[str, Any]:
    """
    Génère un rapport complet de prédiction de diabète avec un PDF téléchargeable et des visualisations
    
    Args:
        patient_data: Données du patient
        doctor_info: Informations sur le médecin
        
    Returns:
        Rapport complet avec lien de téléchargement PDF et visualisations
    """
    try:
        # Effectuer la prédiction
        prediction_result = await predict_diabetes(patient_data)
        
        if not prediction_result.get("success", False):
            return prediction_result
        
        # Générer des visualisations si ce n'est pas déjà fait
        if not prediction_result.get("visualizations"):
            visualizations = generate_diabetes_visualizations(patient_data, prediction_result)
            if visualizations.get("success", False):
                prediction_result["visualizations"] = {
                    "paths": visualizations.get("visualization_paths", []),
                    "base64": visualizations.get("visualization_base64", {})
                }
        
        # Générer des visualisations avec Plotly pour le frontend
        plotly_charts = generate_plotly_visualizations(patient_data, prediction_result)
        chartjs_data = generate_chartjs_data(patient_data, prediction_result)
        
        # Générer le rapport de base
        report = {
            "report_type": "Analyse de risque de diabète",
            "hospital": doctor_info.get("hospital", "Centre Hospitalier Universitaire"),
            "date": datetime.now().strftime("%d/%m/%Y"),
            "patient_info": {
                "name": patient_data.get("name", ""),
                "id": patient_data.get("id", ""),
                "age": patient_data.get("age", 0),
                "gender": patient_data.get("gender", "")
            },
            "doctor_info": {
                "name": doctor_info.get("name", ""),
                "id": doctor_info.get("id", ""),
                "speciality": doctor_info.get("speciality", "Endocrinologie")
            },
            "prediction_results": prediction_result,
            "risk_factors": {
                "pregnancies": patient_data.get("pregnancies", 0),
                "glucose": patient_data.get("glucose", 0),
                "blood_pressure": patient_data.get("bloodpressure", 0),
                "skin_thickness": patient_data.get("skinthickness", 0),
                "insulin": patient_data.get("insulin", 0),
                "bmi": patient_data.get("bmi", 0),
                "diabetes_pedigree_function": patient_data.get("diabetespedigreefunction", 0),
                "age": patient_data.get("age", 0)
            },
            "recommendation": get_recommendation(prediction_result),
            "created_at": datetime.utcnow().isoformat(),
            "visualizations": prediction_result.get("visualizations", {}).get("base64", {}),
            "plotly_charts": plotly_charts,
            "chartjs_data": chartjs_data
        }
        
        # Générer le PDF amélioré
        pdf_result = await generate_diabetes_pdf_report(patient_data, doctor_info, prediction_result)
        
        if pdf_result.get("success", False):
            # Ajouter les informations du PDF au rapport
            report["pdf"] = {
                "report_id": pdf_result.get("report_id"),
                "report_url": pdf_result.get("report_url"),
                "report_path": pdf_result.get("report_path")
            }
            
            # Ajouter des explications détaillées pour chaque section
            report["explanations"] = {
                "prediction": get_prediction_explanation(prediction_result),
                "risk_factors": get_risk_factors_explanation(patient_data),
                "visualizations": {
                    "prediction_chart": "Ce graphique montre la probabilité que le patient soit diabétique ou non-diabétique, basée sur l'analyse de ses facteurs de risque.",
                    "risk_factors_chart": "Ce graphique radar compare les facteurs de risque du patient aux valeurs de référence, permettant d'identifier visuellement les zones de préoccupation.",
                    "factors_comparison_chart": "Ce graphique en barres compare chaque facteur de risque individuel à sa valeur de référence, montrant précisément où le patient se situe par rapport aux normes."
                }
            }
        
        return {
            "success": True,
            "report": report
        }
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération du rapport: {e}")
        return {
            "success": False,
            "error": str(e)
        }

def generate_plotly_visualizations(patient_data: Dict[str, Any], prediction_result: Dict[str, Any]) -> Dict[str, str]:
    """
    Génère des visualisations interactives avec Plotly
    
    Args:
        patient_data: Données du patient
        prediction_result: Résultat de la prédiction
        
    Returns:
        Dictionnaire contenant les visualisations Plotly en format HTML
    """
    try:
        visualization_html = {}
        
        # 1. Graphique en anneau pour la prédiction avec Plotly
        prediction = prediction_result.get("prediction", 0)
        probability_diabetic = prediction_result.get("probability", {}).get("diabetic", 0)
        probability_not_diabetic = prediction_result.get("probability", {}).get("not_diabetic", 0)
        
        fig1 = go.Figure(data=[go.Pie(
            labels=['Diabétique', 'Non-Diabétique'],
            values=[probability_diabetic, probability_not_diabetic],
            hole=.4,
            marker_colors=['#FF6B6B', '#4ECDC4'],
            textinfo='label+percent',
            pull=[0.1 if prediction == 1 else 0, 0 if prediction == 1 else 0.1]
        )])
        
        fig1.update_layout(
            title_text="Probabilité de Diabète vs Non-Diabète",
            font=dict(size=14),
            hoverlabel=dict(bgcolor="white", font_size=14),
            margin=dict(t=50, b=50, l=20, r=20),
            height=500,
            width=600,
            showlegend=True,
            legend=dict(orientation="h", y=-0.1)
        )
        
        # Convertir en HTML
        visualization_html['prediction_chart'] = pio.to_html(fig1, full_html=False, include_plotlyjs='cdn')
        
        # 2. Graphique radar pour les facteurs de risque avec Plotly
        categories = ['Grossesses', 'Glucose', 'Pression Art.', 'Épaisseur Peau', 
                     'Insuline', 'IMC', 'Fonction Pédigrée', 'Âge']
        
        # Valeurs de référence (valeurs moyennes pour les diabétiques)
        reference_values = [3.8, 140, 70, 23, 80, 30, 0.5, 50]
        
        # Valeurs du patient
        patient_values = [
            patient_data.get("pregnancies", 0),
            patient_data.get("glucose", 0),
            patient_data.get("bloodpressure", 0),
            patient_data.get("skinthickness", 0),
            patient_data.get("insulin", 0),
            patient_data.get("bmi", 0),
            patient_data.get("diabetespedigreefunction", 0),
            patient_data.get("age", 0)
        ]
        
        # Ajouter le premier point à la fin pour fermer le graphique
        categories_closed = categories + [categories[0]]
        reference_values_closed = reference_values + [reference_values[0]]
        patient_values_closed = patient_values + [patient_values[0]]
        
        fig2 = go.Figure()
        
        fig2.add_trace(go.Scatterpolar(
            r=patient_values_closed,
            theta=categories_closed,
            fill='toself',
            name='Patient',
            line_color='#FF9F1C',
            fillcolor='rgba(255, 159, 28, 0.2)'
        ))
        
        fig2.add_trace(go.Scatterpolar(
            r=reference_values_closed,
            theta=categories_closed,
            fill='toself',
            name='Référence',
            line_color='#2EC4B6',
            fillcolor='rgba(46, 196, 182, 0.2)'
        ))
        
        fig2.update_layout(
            title="Facteurs de Risque par Rapport à la Référence",
            polar=dict(
                radialaxis=dict(
                    visible=True,
                )
            ),
            showlegend=True,
            height=600,
            width=700
        )
        
        # Convertir en HTML
        visualization_html['risk_factors_chart'] = pio.to_html(fig2, full_html=False, include_plotlyjs='cdn')
        
        # 3. Graphique en barres pour comparer les facteurs individuels
        fig3 = go.Figure()
        
        fig3.add_trace(go.Bar(
            x=categories,
            y=patient_values,
            name='Patient',
            marker_color='#FF9F1C'
        ))
        
        fig3.add_trace(go.Bar(
            x=categories,
            y=reference_values,
            name='Référence',
            marker_color='#2EC4B6'
        ))
        
        # Calcul de la valeur maximale pour définir les limites de l'axe Y
        max_y_value = max(max(patient_values), max(reference_values)) * 1.1
        
        fig3.update_layout(
            title="Comparaison des Facteurs",
            xaxis_title="Facteurs",
            yaxis_title="Valeurs",
            barmode='group',
            height=500,
            width=800,
            yaxis=dict(range=[0, max_y_value]),
            legend=dict(
                orientation="h",
                yanchor="bottom",
                y=1.02,
                xanchor="right",
                x=1
            )
        )
        
        # Convertir en HTML
        visualization_html['factors_comparison_chart'] = pio.to_html(fig3, full_html=False, include_plotlyjs='cdn')
        
        return visualization_html
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération des visualisations Plotly: {e}")
        return {}

def generate_chartjs_data(patient_data: Dict[str, Any], prediction_result: Dict[str, Any]) -> Dict[str, Any]:
    """
    Génère des données au format Chart.js pour les visualisations côté client
    
    Args:
        patient_data: Données du patient
        prediction_result: Résultat de la prédiction
        
    Returns:
        Dictionnaire contenant les données pour Chart.js
    """
    try:
        chartjs_data = {}
        
        # 1. Données pour graphique en anneau (doughnut chart)
        prediction = prediction_result.get("prediction", 0)
        probability_diabetic = prediction_result.get("probability", {}).get("diabetic", 0)
        probability_not_diabetic = prediction_result.get("probability", {}).get("not_diabetic", 0)
        
        prediction_chart_data = {
            "type": "doughnut",
            "data": {
                "labels": ["Diabétique", "Non-Diabétique"],
                "datasets": [{
                    "data": [round(probability_diabetic * 100, 1), round(probability_not_diabetic * 100, 1)],
                    "backgroundColor": ["rgba(255, 107, 107, 0.8)", "rgba(78, 205, 196, 0.8)"],
                    "borderColor": ["rgb(255, 107, 107)", "rgb(78, 205, 196)"],
                    "borderWidth": 1,
                    "hoverOffset": 4
                }]
            },
            "options": {
                "responsive": True,
                "plugins": {
                    "legend": {
                        "position": "bottom"
                    },
                    "title": {
                        "display": True,
                        "text": "Probabilité de Diabète vs Non-Diabète"
                    }
                }
            }
        }
        
        chartjs_data['prediction_chart'] = prediction_chart_data
        
        # 2. Données pour graphique radar (radar chart)
        categories = ['Grossesses', 'Glucose', 'Pression Art.', 'Épaisseur Peau', 
                     'Insuline', 'IMC', 'Fonction Pédigrée', 'Âge']
        
        # Valeurs de référence (valeurs moyennes pour les diabétiques)
        reference_values = [3.8, 140, 70, 23, 80, 30, 0.5, 50]
        
        # Valeurs du patient
        patient_values = [
            patient_data.get("pregnancies", 0),
            patient_data.get("glucose", 0),
            patient_data.get("bloodpressure", 0),
            patient_data.get("skinthickness", 0),
            patient_data.get("insulin", 0),
            patient_data.get("bmi", 0),
            patient_data.get("diabetespedigreefunction", 0),
            patient_data.get("age", 0)
        ]
        
        radar_chart_data = {
            "type": "radar",
            "data": {
                "labels": categories,
                "datasets": [
                    {
                        "label": "Patient",
                        "data": patient_values,
                        "fill": True,
                        "backgroundColor": "rgba(255, 159, 28, 0.2)",
                        "borderColor": "rgb(255, 159, 28)",
                        "pointBackgroundColor": "rgb(255, 159, 28)",
                        "pointBorderColor": "#fff",
                        "pointHoverBackgroundColor": "#fff",
                        "pointHoverBorderColor": "rgb(255, 159, 28)"
                    },
                    {
                        "label": "Référence",
                        "data": reference_values,
                        "fill": True,
                        "backgroundColor": "rgba(46, 196, 182, 0.2)",
                        "borderColor": "rgb(46, 196, 182)",
                        "pointBackgroundColor": "rgb(46, 196, 182)",
                        "pointBorderColor": "#fff",
                        "pointHoverBackgroundColor": "#fff",
                        "pointHoverBorderColor": "rgb(46, 196, 182)"
                    }
                ]
            },
            "options": {
                "responsive": True,
                "plugins": {
                    "legend": {
                        "position": "top"
                    },
                    "title": {
                        "display": True,
                        "text": "Facteurs de Risque par Rapport à la Référence"
                    }
                }
            }
        }
        
        chartjs_data['radar_chart'] = radar_chart_data
        
        # 3. Données pour graphique en barres (bar chart)
        bar_chart_data = {
            "type": "bar",
            "data": {
                "labels": categories,
                "datasets": [
                    {
                        "label": "Patient",
                        "data": patient_values,
                        "backgroundColor": "rgba(255, 159, 28, 0.8)",
                        "borderColor": "rgb(255, 159, 28)",
                        "borderWidth": 1
                    },
                    {
                        "label": "Référence",
                        "data": reference_values,
                        "backgroundColor": "rgba(46, 196, 182, 0.8)",
                        "borderColor": "rgb(46, 196, 182)",
                        "borderWidth": 1
                    }
                ]
            },
            "options": {
                "responsive": True,
                "plugins": {
                    "legend": {
                        "position": "top"
                    },
                    "title": {
                        "display": True,
                        "text": "Comparaison des Facteurs"
                    }
                },
                "scales": {
                    "y": {
                        "beginAtZero": True,
                        "max": max(max(patient_values), max(reference_values)) * 1.1
                    }
                }
            }
        }
        
        chartjs_data['bar_chart'] = bar_chart_data
        
        return chartjs_data
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération des données Chart.js: {e}")
        return {}

def get_prediction_explanation(prediction_result: Dict[str, Any]) -> str:
    """
    Génère une explication détaillée de la prédiction
    
    Args:
        prediction_result: Résultat de la prédiction
        
    Returns:
        Explication textuelle détaillée
    """
    prediction = prediction_result.get("prediction", 0)
    probability_diabetic = prediction_result.get("probability", {}).get("diabetic", 0)
    
    if prediction == 1:
        if probability_diabetic > 0.8:
            return f"Le modèle d'IA indique un risque très élevé de diabète avec une probabilité de {probability_diabetic:.1%}. Cette prédiction est basée sur plusieurs facteurs de risque qui dépassent les seuils habituels. Un suivi médical immédiat est fortement recommandé pour confirmer ce diagnostic et commencer un traitement approprié."
        elif probability_diabetic > 0.6:
            return f"Le modèle d'IA détecte un risque significatif de diabète avec une probabilité de {probability_diabetic:.1%}. Cette prédiction montre plusieurs facteurs de risque élevés qui nécessitent une attention médicale. Un bilan complet est recommandé pour confirmer ou infirmer ce diagnostic préliminaire."
        else:
            return f"Le modèle d'IA suggère un risque modéré mais significatif de diabète avec une probabilité de {probability_diabetic:.1%}. Bien que le risque ne soit pas extrêmement élevé, certains facteurs méritent une attention particulière. Une consultation médicale est conseillée."
    else:
        if probability_diabetic > 0.4:
            return f"Le modèle d'IA ne détecte pas un diabète établi, mais la probabilité de {probability_diabetic:.1%} indique un risque à surveiller. Certains facteurs individuels présentent des valeurs élevées qui pourraient conduire à développer un diabète dans le futur."
        else:
            return f"Le modèle d'IA indique un faible risque de diabète avec une probabilité de seulement {probability_diabetic:.1%}. La plupart des facteurs de risque sont dans les normes acceptables. Maintenir un mode de vie sain reste important pour conserver ce faible niveau de risque."

def get_risk_factors_explanation(patient_data: Dict[str, Any]) -> str:
    """
    Génère une explication détaillée des facteurs de risque
    
    Args:
        patient_data: Données du patient
        
    Returns:
        Explication textuelle détaillée
    """
    high_risk_factors = []
    normal_factors = []
    
    # Vérifier chaque facteur
    if patient_data.get("glucose", 0) > 125:
        high_risk_factors.append(f"niveau de glucose élevé ({patient_data.get('glucose')} mg/dL)")
    else:
        normal_factors.append("glucose")
        
    if patient_data.get("bmi", 0) > 30:
        high_risk_factors.append(f"IMC indiquant une obésité ({patient_data.get('bmi')} kg/m²)")
    elif patient_data.get("bmi", 0) > 25:
        high_risk_factors.append(f"IMC indiquant un surpoids ({patient_data.get('bmi')} kg/m²)")
    else:
        normal_factors.append("IMC")
        
    if patient_data.get("bloodpressure", 0) > 90:
        high_risk_factors.append(f"pression artérielle élevée ({patient_data.get('bloodpressure')} mmHg)")
    else:
        normal_factors.append("pression artérielle")
        
    if patient_data.get("age", 0) > 45:
        high_risk_factors.append(f"âge ({patient_data.get('age')} ans)")
    else:
        normal_factors.append("âge")
        
    if patient_data.get("diabetespedigreefunction", 0) > 0.5:
        high_risk_factors.append(f"prédisposition génétique élevée ({patient_data.get('diabetespedigreefunction')})")
    else:
        normal_factors.append("prédisposition génétique")
    
    # Construire l'explication
    explanation = "L'analyse des facteurs de risque montre "
    
    if high_risk_factors:
        explanation += f"des préoccupations concernant: {', '.join(high_risk_factors)}. "
        if normal_factors:
            explanation += f"Les autres facteurs ({', '.join(normal_factors)}) sont dans les normes acceptables. "
        explanation += "Les facteurs de risque élevés devraient faire l'objet d'un suivi médical."
    else:
        explanation += "que tous les facteurs de risque sont dans les normes acceptables. Continuez à maintenir ces bonnes valeurs avec un mode de vie sain."
    
    return explanation 

async def generate_analysis_report_pdf(analysis: Dict[str, Any], user: Dict[str, Any]) -> bytes:
    """
    Génère un rapport PDF à partir d'un résultat d'analyse d'image
    
    Args:
        analysis: Données de l'analyse
        user: Informations sur l'utilisateur demandant le rapport
        
    Returns:
        Contenu du PDF en bytes
    """
    try:
        # Récupérer l'image associée
        image = await get_image_by_id(str(analysis["image_id"]))
        
        if not image:
            raise ValueError("Image associée non trouvée")
        
        # Créer un buffer pour le PDF
        buffer = io.BytesIO()
        
        # Créer le document PDF
        doc = SimpleDocTemplate(
            buffer, 
            pagesize=A4,
            title=f"Rapport d'analyse médicale - {image.get('title', 'Sans titre')}",
            author=f"{user.get('name', 'Médecin')}",
            subject="Rapport d'analyse d'image médicale"
        )
        
        # Styles pour le document
        styles = getSampleStyleSheet()
        styles.add(ParagraphStyle(
            name='Heading1',
            parent=styles['Heading1'],
            fontSize=16,
            spaceAfter=12
        ))
        styles.add(ParagraphStyle(
            name='Heading2',
            parent=styles['Heading2'],
            fontSize=14,
            spaceAfter=10
        ))
        styles.add(ParagraphStyle(
            name='Normal',
            parent=styles['Normal'],
            fontSize=11,
            spaceAfter=8
        ))
        
        # Contenu du document
        content = []
        
        # Titre
        content.append(Paragraph(f"Rapport d'analyse médicale", styles['Heading1']))
        content.append(Paragraph(f"Image: {image.get('title', 'Sans titre')}", styles['Heading2']))
        content.append(Spacer(1, 12))
        
        # Informations générales
        content.append(Paragraph("Informations générales", styles['Heading2']))
        
        data = [
            ["Date de l'analyse", analysis.get("created_at", "").split("T")[0] if "created_at" in analysis else ""],
            ["Modèle d'IA utilisé", analysis.get("model_name", "Inconnu")],
            ["Version du modèle", analysis.get("model_version", "1.0")],
            ["Type d'image", image.get("image_type", "Non spécifié")],
            ["Partie du corps", image.get("body_part", "Non spécifiée")],
        ]
        
        table = Table(data, colWidths=[200, 300])
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
            ('TEXTCOLOR', (0, 0), (0, -1), colors.black),
            ('ALIGN', (0, 0), (0, -1), 'LEFT'),
            ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (0, -1), 10),
            ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
            ('BACKGROUND', (1, 0), (-1, -1), colors.white),
            ('GRID', (0, 0), (-1, -1), 1, colors.black),
        ]))
        
        content.append(table)
        content.append(Spacer(1, 12))
        
        # Résultat de l'analyse
        content.append(Paragraph("Résultat de l'analyse", styles['Heading2']))
        
        # Diagnostic et confiance
        prediction = analysis.get("prediction", {})
        if prediction:
            content.append(Paragraph(f"<b>Diagnostic:</b> {prediction.get('label', 'Non disponible')}", styles['Normal']))
            confidence = prediction.get('confidence', 0)
            content.append(Paragraph(f"<b>Niveau de confiance:</b> {confidence * 100:.2f}%", styles['Normal']))
        
        # Findings (Résultats)
        findings = analysis.get("findings", {})
        if findings:
            content.append(Paragraph("Résultats détaillés:", styles['Normal']))
            if isinstance(findings, dict):
                findings_data = [[k, str(v)] for k, v in findings.items()]
                findings_table = Table(findings_data, colWidths=[200, 300])
                findings_table.setStyle(TableStyle([
                    ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                    ('BACKGROUND', (0, 0), (0, -1), colors.lightgrey),
                    ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                ]))
                content.append(findings_table)
            elif isinstance(findings, list):
                for finding in findings:
                    content.append(Paragraph(f"• {finding}", styles['Normal']))
        
        # Recommendations
        recommendations = analysis.get("recommendations", [])
        if recommendations:
            content.append(Paragraph("Recommandations:", styles['Normal']))
            if isinstance(recommendations, dict):
                for key, value in recommendations.items():
                    content.append(Paragraph(f"<b>{key}:</b> {value}", styles['Normal']))
            elif isinstance(recommendations, list):
                for rec in recommendations:
                    content.append(Paragraph(f"• {rec}", styles['Normal']))
        
        # Ajouter des visualisations si disponibles
        visualization_paths = analysis.get("visualization_paths", [])
        if visualization_paths:
            content.append(Spacer(1, 12))
            content.append(Paragraph("Visualisations", styles['Heading2']))
            
            for i, path in enumerate(visualization_paths):
                if os.path.exists(path):
                    img = ReportLabImage(path, width=450, height=300)
                    content.append(img)
                    content.append(Spacer(1, 5))
                    content.append(Paragraph(f"<i>Figure {i+1}</i>", styles['Normal']))
                    content.append(Spacer(1, 10))
        
        # Texte extrait par OCR si disponible
        if image.get("extracted_text"):
            content.append(Spacer(1, 12))
            content.append(Paragraph("Texte extrait (OCR)", styles['Heading2']))
            content.append(Paragraph(image.get("extracted_text", ""), styles['Normal']))
        
        # Informations sur le médecin
        content.append(Spacer(1, 20))
        content.append(Paragraph("Rapport généré par:", styles['Normal']))
        content.append(Paragraph(f"Dr. {user.get('name', 'Médecin')}", styles['Normal']))
        
        # Pied de page
        content.append(Spacer(1, 20))
        content.append(Paragraph(f"Ce rapport a été généré automatiquement par Medical AI Platform et doit être validé par un professionnel de santé qualifié. "
                               f"ID du résultat: {analysis.get('_id', 'Non disponible')}", styles['Normal']))
        
        # Construire le document
        doc.build(content)
        
        # Récupérer le contenu du buffer
        buffer.seek(0)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        
        return pdf_bytes
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération du rapport PDF: {e}")
        raise Exception(f"Erreur lors de la génération du rapport: {str(e)}")

def generate_advanced_plotly_visualizations(patient_data: Dict[str, Any], prediction_result: Dict[str, Any]) -> Dict[str, str]:
    """
    Génère des visualisations avancées et esthétiques avec plotly.express
    
    Args:
        patient_data: Données du patient
        prediction_result: Résultat de la prédiction
        
    Returns:
        Dictionnaire contenant les visualisations Plotly en format HTML
    """
    try:
        visualization_html = {}
        
        # Obtenir les données essentielles
        prediction = prediction_result.get("prediction", 0)
        if isinstance(prediction, dict):
            prediction = prediction.get("class", 0)
            
        # Obtenir les probabilités
        if "probability" in prediction_result:
            if isinstance(prediction_result["probability"], dict):
                probability_diabetic = prediction_result["probability"].get("diabetic", 0)
                probability_not_diabetic = prediction_result["probability"].get("not_diabetic", 0)
            else:
                probability_diabetic = prediction_result.get("probability", 0) if prediction == 1 else 0
                probability_not_diabetic = 1 - probability_diabetic
        elif "confidence" in prediction_result:
            probability_diabetic = prediction_result.get("confidence", 0) if prediction == 1 else 0
            probability_not_diabetic = 1 - probability_diabetic
        else:
            probability_diabetic = 0.5 if prediction == 1 else 0.1
            probability_not_diabetic = 0.5 if prediction == 0 else 0.9
        
        # S'assurer que les probabilités ne sont pas nulles
        if probability_diabetic == 0 and probability_not_diabetic == 0:
            probability_diabetic = 0.01 if prediction == 1 else 0.001
            probability_not_diabetic = 0.001 if prediction == 1 else 0.01
        
        # 1. NOUVELLE VISUALISATION: Tableau de bord du statut diabétique
        # Créer un indicateur de jauge avec des seuils de risque
        risk_value = probability_diabetic * 100
        
        fig_gauge = go.Figure()
        
        # Ajouter une jauge avec des zones de couleur
        fig_gauge.add_trace(go.Indicator(
            mode="gauge+number+delta",
            value=risk_value,
            domain={'x': [0, 1], 'y': [0, 1]},
            delta={'reference': 50, 'increasing': {'color': "red"}, 'decreasing': {'color': "green"}},
            gauge={
                'axis': {'range': [0, 100], 'tickwidth': 1, 'tickcolor': "darkblue"},
                'bar': {'color': "royalblue"},
                'bgcolor': "white",
                'borderwidth': 2,
                'bordercolor': "gray",
                'steps': [
                    {'range': [0, 30], 'color': 'green'},
                    {'range': [30, 70], 'color': 'yellow'},
                    {'range': [70, 100], 'color': 'red'}
                ],
                'threshold': {
                    'line': {'color': "red", 'width': 4},
                    'thickness': 0.75,
                    'value': risk_value
                }
            },
            title={
                'text': "Risque de Diabète (%)",
                'font': {'size': 24, 'color': 'darkblue'}
            }
        ))
        
        fig_gauge.update_layout(
            font={'color': "darkblue", 'family': "Arial"},
            height=350,
            width=600,
            margin=dict(l=20, r=20, t=50, b=20),
        )
        
        # Convertir en HTML
        visualization_html['diabetes_risk_gauge'] = pio.to_html(fig_gauge, full_html=False, include_plotlyjs='cdn')
        
        # 2. NOUVELLE VISUALISATION: Analyse de l'impact des facteurs
        # Créer un DataFrame pour l'analyse
        factors = ['Grossesses', 'Glucose', 'Pression Art.', 'Épaisseur Peau', 
                  'Insuline', 'IMC', 'Fonction Pédigrée', 'Âge']
        patient_values = [
            patient_data.get("pregnancies", 0),
            patient_data.get("glucose", 0),
            patient_data.get("bloodpressure", 0),
            patient_data.get("skinthickness", 0),
            patient_data.get("insulin", 0),
            patient_data.get("bmi", 0),
            patient_data.get("diabetespedigreefunction", 0),
            patient_data.get("age", 0)
        ]
        reference_values = [3.8, 140, 70, 23, 80, 30, 0.5, 50]
        
        # Calculer les pourcentages par rapport à la référence
        percent_of_reference = [
            (patient_values[i] / reference_values[i]) * 100 
            if reference_values[i] > 0 else 0 
            for i in range(len(factors))
        ]
        
        # Créer un DataFrame
        factor_data = pd.DataFrame({
            'Facteur': factors,
            'Valeur Patient': patient_values,
            'Valeur Référence': reference_values,
            'Pourcentage Référence': percent_of_reference,
            'Impact': [3, 5, 2, 1, 4, 4, 3, 4]  # Importance relative de chaque facteur (1-5)
        })
        
        # Créer une visualisation en bulles (bubble chart)
        fig_impact = px.scatter(
            factor_data, 
            x="Pourcentage Référence", 
            y="Facteur", 
            size="Impact", 
            color="Valeur Patient",
            color_continuous_scale=px.colors.sequential.Viridis,
            hover_name="Facteur",
            hover_data={
                "Pourcentage Référence": True,
                "Valeur Patient": True,
                "Valeur Référence": True,
                "Impact": False
            },
            size_max=30,
            title="Analyse de l'Impact des Facteurs de Risque"
        )
        
        fig_impact.update_layout(
            xaxis_title="Pourcentage par rapport à la référence (%)",
            yaxis_title="Facteurs de risque",
            height=500,
            width=800,
            coloraxis_colorbar=dict(
                title="Valeur<br>Patient"
            ),
            font=dict(family="Arial, sans-serif", size=12),
            margin=dict(l=20, r=20, t=50, b=20),
        )
        
        # Convertir en HTML
        visualization_html['factors_impact_analysis'] = pio.to_html(fig_impact, full_html=False, include_plotlyjs='cdn')
        
        # 3. NOUVELLE VISUALISATION: Distribution des valeurs du patient
        # Créer un graphique Sunburst (hiérarchique) pour visualiser les facteurs
        
        # Préparer les données pour le sunburst en créant des catégories et sous-catégories
        sunburst_data = {
            'labels': [
                'Tous Facteurs', 
                'Métaboliques', 'Glycémiques', 'Physiologiques', 'Démographiques',  # Catégories
                'IMC', 'Insuline',  # Sous-catégories de Métaboliques
                'Glucose', 'Fonction Pédigrée',  # Sous-catégories de Glycémiques
                'Pression Art.', 'Épaisseur Peau',  # Sous-catégories de Physiologiques
                'Âge', 'Grossesses'  # Sous-catégories de Démographiques
            ],
            'parents': [
                '',  # Racine 
                'Tous Facteurs', 'Tous Facteurs', 'Tous Facteurs', 'Tous Facteurs',  # Catégories -> Racine
                'Métaboliques', 'Métaboliques',  # Sous-catégories -> Métaboliques
                'Glycémiques', 'Glycémiques',  # Sous-catégories -> Glycémiques
                'Physiologiques', 'Physiologiques',  # Sous-catégories -> Physiologiques
                'Démographiques', 'Démographiques'  # Sous-catégories -> Démographiques
            ],
            'values': [
                sum(patient_values),  # Valeur totale
                patient_values[5] + patient_values[4],  # Métaboliques (IMC + Insuline)
                patient_values[1] + patient_values[6],  # Glycémiques (Glucose + Fonction Pédigrée)
                patient_values[2] + patient_values[3],  # Physiologiques (Pression + Épaisseur)
                patient_values[7] + patient_values[0],  # Démographiques (Âge + Grossesses)
                patient_values[5], patient_values[4],  # Valeurs individuelles
                patient_values[1], patient_values[6],  # Valeurs individuelles
                patient_values[2], patient_values[3],  # Valeurs individuelles
                patient_values[7], patient_values[0]   # Valeurs individuelles
            ],
            'branchvalues': 'total'
        }
        
        fig_sunburst = go.Figure(go.Sunburst(
            labels=sunburst_data['labels'],
            parents=sunburst_data['parents'],
            values=sunburst_data['values'],
            branchvalues="total",
            hovertemplate='<b>%{label}</b><br>Valeur: %{value}<br>Pourcentage: %{percentRoot:.1%}',
            maxdepth=2
        ))
        
        fig_sunburst.update_layout(
            title_text='Distribution des Facteurs du Patient',
            height=600,
            width=700,
            margin=dict(t=60, l=20, r=20, b=20),
            font=dict(family="Arial, sans-serif", size=12),
        )
        
        # Convertir en HTML
        visualization_html['factors_distribution'] = pio.to_html(fig_sunburst, full_html=False, include_plotlyjs='cdn')
        
        # 4. NOUVELLE VISUALISATION: Timeline de progression des valeurs
        # Cette visualisation montre comment le risque évolue avec différentes améliorations
        
        # Calculer l'impact de l'amélioration de chaque facteur sur la probabilité
        improvement_scenarios = []
        
        # Baseline: risque actuel
        improvement_scenarios.append({
            'Scénario': 'État Actuel',
            'Risque Estimé (%)': risk_value,
            'Amélioration': 'Aucune'
        })
        
        # Ajouter des scénarios d'amélioration hypothétiques
        improvement_scenarios.extend([
            {'Scénario': 'Amélioration Glucose', 'Risque Estimé (%)': max(0, risk_value * 0.75), 'Amélioration': 'Glucose -25%'},
            {'Scénario': 'Amélioration IMC', 'Risque Estimé (%)': max(0, risk_value * 0.80), 'Amélioration': 'IMC -20%'},
            {'Scénario': 'Amélioration Insuline', 'Risque Estimé (%)': max(0, risk_value * 0.85), 'Amélioration': 'Insuline -15%'},
            {'Scénario': 'Tous Paramètres', 'Risque Estimé (%)': max(0, risk_value * 0.50), 'Amélioration': 'Tous -50%'}
        ])
        
        # Créer un DataFrame pour les scénarios
        df_scenarios = pd.DataFrame(improvement_scenarios)
        
        # Créer un graphique en ligne pour montrer la progression potentielle
        fig_progress = px.line(
            df_scenarios, 
            x='Scénario', 
            y='Risque Estimé (%)',
            markers=True,
            text='Amélioration',
            color_discrete_sequence=['#0072B2'],
            title='Évolution Potentielle du Risque de Diabète'
        )
        
        # Ajouter des annotations pour chaque point
        fig_progress.update_traces(
            textposition='top center',
            line=dict(width=3),
            marker=dict(size=12)
        )
        
        # Améliorer la mise en page
        fig_progress.update_layout(
            xaxis_title='Scénarios d\'Amélioration',
            yaxis_title='Risque de Diabète (%)',
            height=400,
            width=800,
            margin=dict(l=20, r=20, t=50, b=20),
            font=dict(family="Arial, sans-serif", size=12),
            yaxis=dict(range=[0, max(100, risk_value * 1.1)])
        )
        
        # Convertir en HTML
        visualization_html['risk_progression'] = pio.to_html(fig_progress, full_html=False, include_plotlyjs='cdn')
        
        return visualization_html
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération des visualisations avancées Plotly: {e}")
        return {}

async def generate_liver_report_pdf(patient_data: Dict[str, Any], doctor_info: Dict[str, Any]) -> bytes:
    """
    Génère un rapport PDF pour l'analyse de maladie du foie
    
    Args:
        patient_data: Données du patient
        doctor_info: Informations sur le médecin
        
    Returns:
        Contenu du PDF en bytes
    """
    try:
        # Créer un buffer pour le PDF
        buffer = io.BytesIO()
        
        # Créer le document PDF
        pdf_filename = f"Liver_Disease_Report_{patient_data.get('name', 'Patient').replace(' ', '_')}.pdf"
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        
        # Styles pour le document
        styles = getSampleStyleSheet()
        
        # Créer des styles personnalisés
        title_style = ParagraphStyle(
            "Title",
            parent=styles["Title"],
            fontSize=14,
            textColor=colors.black,
            alignment=0,
            spaceAfter=10
        )
        
        text_style = ParagraphStyle(
            "BodyText",
            parent=styles["BodyText"],
            fontSize=10,
            leading=12,
            textColor=colors.black
        )

        current_date = datetime.now().strftime("%d/%m/%Y")
        
        # Diagnostic et résultat
        result = "Maladie du foie détectée" if patient_data.get("Result", 0) == 1 else "Aucune maladie du foie détectée"
        
        # Données de test pour le rapport
        test_data = [
            ["Facteur", "Résultat"],
            ["Bilirubine totale", f"{patient_data.get('Total Bilirubin', 'N/A')} mg/dL"],
            ["Bilirubine directe", f"{patient_data.get('Direct Bilirubin', 'N/A')} mg/dL"],
            ["Phosphatase alcaline", f"{patient_data.get('Alkphos Alkaline Phosphotase', 'N/A')} U/L"],
            ["SGPT (ALT)", f"{patient_data.get('Sgpt Alamine Aminotransferase', 'N/A')} U/L"],
            ["SGOT (AST)", f"{patient_data.get('Sgot Aspartate Aminotransferase', 'N/A')} U/L"],
            ["Protéines totales", f"{patient_data.get('Total Protiens', 'N/A')} g/dL"],
            ["Albumine", f"{patient_data.get('ALB Albumin', 'N/A')} g/dL"],
            ["Ratio A/G", f"{patient_data.get('A/G Ratio Albumin and Globulin Ratio', 'N/A')}"]
        ]

        # Créer le tableau des résultats
        results_table = Table(test_data, colWidths=[250, 250])
        results_table.setStyle(TableStyle([
            ('FONT', (0,0), (-1,-1), 'Helvetica'),
            ('FONTSIZE', (0,0), (-1,-1), 10),
            ('LINEBELOW', (0,0), (-1,0), 1, colors.black),
            ('LINEBELOW', (0,1), (-1,-2), 0.5, colors.grey),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 5),
            ('TOPPADDING', (0,0), (-1,-1), 5),
        ]))

        # Préparer les observations cliniques basées sur les valeurs
        observations = []
        
        # Bilirubine totale (normale: 0.1-1.2 mg/dL)
        bilirubin = patient_data.get('Total Bilirubin', 0)
        if bilirubin > 1.2:
            observations.append(f"Bilirubine totale élevée ({bilirubin} mg/dL) - peut indiquer une maladie du foie ou une obstruction biliaire.")
        
        # SGPT (ALT) (normal: <40 U/L)
        sgpt = patient_data.get('Sgpt Alamine Aminotransferase', 0)
        if sgpt > 40:
            observations.append(f"SGPT élevé ({sgpt} U/L) - indique une inflammation ou des dommages au foie.")
        
        # SGOT (AST) (normal: <40 U/L)
        sgot = patient_data.get('Sgot Aspartate Aminotransferase', 0)
        if sgot > 40:
            observations.append(f"SGOT élevé ({sgot} U/L) - peut indiquer des dommages au foie ou aux muscles.")
        
        # Albumine (normale: 3.5-5.0 g/dL)
        albumin = patient_data.get('ALB Albumin', 0)
        if albumin < 3.5:
            observations.append(f"Albumine basse ({albumin} g/dL) - peut indiquer une maladie chronique du foie.")
        
        # Si aucune observation, ajouter une note standard
        if not observations:
            if patient_data.get("Result", 0) == 1:
                observations.append("Les marqueurs biochimiques suggèrent une possible maladie du foie malgré des valeurs proches de la normale.")
            else:
                observations.append("Tous les paramètres sont dans les limites normales.")
        
        # Recommandations basées sur le résultat
        recommendations = []
        if patient_data.get("Result", 0) == 1:
            recommendations = [
                "Consultation avec un hépatologue recommandée",
                "Imagerie hépatique (échographie, scanner) à envisager",
                "Éviter l'alcool et les médicaments hépatotoxiques",
                "Suivre un régime alimentaire faible en graisses"
            ]
        else:
            recommendations = [
                "Suivi de routine recommandé",
                "Maintenir une alimentation équilibrée",
                "Limiter la consommation d'alcool",
                "Exercice régulier recommandé"
            ]

        # Structure du document
        content = [
            Paragraph(f"Hôpital: {doctor_info.get('hospital', 'Centre Hospitalier')}", text_style),
            Paragraph(f"Date: {current_date}", text_style),
            Paragraph(f"Patient: {patient_data.get('name', 'Patient')}", text_style),
            Paragraph(f"Médecin: Dr. {doctor_info.get('name', 'Médecin')}", text_style),
            Spacer(1, 20),
            Paragraph("RAPPORT D'ANALYSE HÉPATIQUE", title_style),
            Spacer(1, 10),
            Paragraph(f"<b>Diagnostic:</b> {result}", text_style),
            Spacer(1, 15),
            results_table,
            Spacer(1, 20),
            Paragraph("<b>Observations:</b>", text_style),
        ]
        
        # Ajouter les observations
        for obs in observations:
            content.append(Paragraph(f"• {obs}", text_style))
            
        content.append(Spacer(1, 15))
        content.append(Paragraph("<b>Recommandations:</b>", text_style))
        
        # Ajouter les recommandations
        for rec in recommendations:
            content.append(Paragraph(f"• {rec}", text_style))
            
        # Ajouter la signature
        content.extend([
            Spacer(1, 30),
            Paragraph("Signature: ___________________", text_style),
            Paragraph(f"Dr. {doctor_info.get('name', 'Médecin')}", text_style),
            Paragraph(f"Date: {current_date}", text_style)
        ])

        # Construire le document
        doc.build(content)
        
        # Récupérer le contenu du buffer
        buffer.seek(0)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        
        return pdf_bytes
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération du rapport PDF de foie: {e}")
        raise Exception(f"Erreur lors de la génération du rapport de foie: {str(e)}")

async def generate_anemia_report_pdf(patient_data: Dict[str, Any], doctor_info: Dict[str, Any]) -> bytes:
    """
    Génère un rapport PDF pour l'analyse d'anémie
    
    Args:
        patient_data: Données du patient
        doctor_info: Informations sur le médecin
        
    Returns:
        Contenu du PDF en bytes
    """
    try:
        # Créer un buffer pour le PDF
        buffer = io.BytesIO()
        
        # Créer le document PDF
        pdf_filename = f"Anemia_Report_{patient_data.get('name', 'Patient').replace(' ', '_')}.pdf"
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        
        # Styles pour le document
        styles = getSampleStyleSheet()
        
        # Créer des styles personnalisés
        title_style = ParagraphStyle(
            "Title",
            parent=styles["Title"],
            fontSize=14,
            textColor=colors.black,
            alignment=0,
            spaceAfter=10
        )
        
        text_style = ParagraphStyle(
            "BodyText",
            parent=styles["BodyText"],
            fontSize=10,
            leading=12,
            textColor=colors.black
        )

        current_date = datetime.now().strftime("%d/%m/%Y")
        
        # Convertir le genre en format lisible
        gender = "Femme" if patient_data.get("Gender", 0) == 0 else "Homme"
        
        # Diagnostic et résultat
        result = "Anémie détectée" if patient_data.get("Result", 0) == 1 else "Aucune anémie détectée"
        
        # Données de test pour le rapport
        test_data = [
            ["Facteur", "Résultat"],
            ["Genre", gender],
            ["Hémoglobine", f"{patient_data.get('Hemoglobin', 'N/A')} g/dL"],
            ["MCH", f"{patient_data.get('MCH', 'N/A')} pg"],
            ["MCHC", f"{patient_data.get('MCHC', 'N/A')} g/dL"],
            ["MCV", f"{patient_data.get('MCV', 'N/A')} fL"]
        ]

        # Créer le tableau des résultats
        results_table = Table(test_data, colWidths=[250, 250])
        results_table.setStyle(TableStyle([
            ('FONT', (0,0), (-1,-1), 'Helvetica'),
            ('FONTSIZE', (0,0), (-1,-1), 10),
            ('LINEBELOW', (0,0), (-1,0), 1, colors.black),
            ('LINEBELOW', (0,1), (-1,-2), 0.5, colors.grey),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 5),
            ('TOPPADDING', (0,0), (-1,-1), 5),
        ]))

        # Préparer les observations cliniques basées sur les valeurs
        observations = []
        
        # Hémoglobine (normale: hommes 13.5-17.5 g/dL, femmes 12.0-15.5 g/dL)
        hemoglobin = patient_data.get('Hemoglobin', 0)
        if patient_data.get("Gender", 0) == 1:  # Homme
            if hemoglobin < 13.5:
                observations.append(f"Hémoglobine basse ({hemoglobin} g/dL) - indique une anémie.")
        else:  # Femme
            if hemoglobin < 12.0:
                observations.append(f"Hémoglobine basse ({hemoglobin} g/dL) - indique une anémie.")
        
        # MCH (normal: 27-33 pg)
        mch = patient_data.get('MCH', 0)
        if mch < 27:
            observations.append(f"MCH bas ({mch} pg) - suggère une anémie microcytaire.")
        elif mch > 33:
            observations.append(f"MCH élevé ({mch} pg) - suggère une anémie macrocytaire.")
        
        # MCHC (normal: 33-36 g/dL)
        mchc = patient_data.get('MCHC', 0)
        if mchc < 33:
            observations.append(f"MCHC bas ({mchc} g/dL) - suggère une hypochromie.")
        
        # MCV (normal: 80-100 fL)
        mcv = patient_data.get('MCV', 0)
        if mcv < 80:
            observations.append(f"MCV bas ({mcv} fL) - suggère une anémie microcytaire.")
        elif mcv > 100:
            observations.append(f"MCV élevé ({mcv} fL) - suggère une anémie macrocytaire.")
        
        # Si aucune observation, ajouter une note standard
        if not observations:
            if patient_data.get("Result", 0) == 1:
                observations.append("Les indices érythrocytaires suggèrent une anémie malgré des valeurs proches de la normale.")
            else:
                observations.append("Tous les paramètres sont dans les limites normales.")
        
        # Recommandations basées sur le résultat
        recommendations = []
        if patient_data.get("Result", 0) == 1:
            recommendations = [
                "Supplémentation en fer à envisager",
                "Analyse de la ferritine sérique recommandée",
                "Alimentation riche en fer (viande rouge, légumes verts)",
                "Suivi hématologique recommandé"
            ]
        else:
            recommendations = [
                "Suivi de routine recommandé",
                "Maintenir une alimentation équilibrée",
                "Éviter les carences en fer et en vitamine B12",
                "Contrôle sanguin annuel recommandé"
            ]

        # Structure du document
        content = [
            Paragraph(f"Hôpital: {doctor_info.get('hospital', 'Centre Hospitalier')}", text_style),
            Paragraph(f"Date: {current_date}", text_style),
            Paragraph(f"Patient: {patient_data.get('name', 'Patient')}", text_style),
            Paragraph(f"Médecin: Dr. {doctor_info.get('name', 'Médecin')}", text_style),
            Spacer(1, 20),
            Paragraph("RAPPORT D'ANALYSE D'ANÉMIE", title_style),
            Spacer(1, 10),
            Paragraph(f"<b>Diagnostic:</b> {result}", text_style),
            Spacer(1, 15),
            results_table,
            Spacer(1, 20),
            Paragraph("<b>Observations:</b>", text_style),
        ]
        
        # Ajouter les observations
        for obs in observations:
            content.append(Paragraph(f"• {obs}", text_style))
            
        content.append(Spacer(1, 15))
        content.append(Paragraph("<b>Recommandations:</b>", text_style))
        
        # Ajouter les recommandations
        for rec in recommendations:
            content.append(Paragraph(f"• {rec}", text_style))
            
        # Ajouter la signature
        content.extend([
            Spacer(1, 30),
            Paragraph("Signature: ___________________", text_style),
            Paragraph(f"Dr. {doctor_info.get('name', 'Médecin')}", text_style),
            Paragraph(f"Date: {current_date}", text_style)
        ])

        # Construire le document
        doc.build(content)
        
        # Récupérer le contenu du buffer
        buffer.seek(0)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        
        return pdf_bytes
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération du rapport PDF d'anémie: {e}")
        raise Exception(f"Erreur lors de la génération du rapport d'anémie: {str(e)}")

async def generate_thyroid_report_pdf(patient_data: Dict[str, Any], doctor_info: Dict[str, Any]) -> bytes:
    """
    Génère un rapport PDF pour l'analyse de maladie thyroïdienne
    
    Args:
        patient_data: Données du patient
        doctor_info: Informations sur le médecin
        
    Returns:
        Contenu du PDF en bytes
    """
    try:
        # Créer un buffer pour le PDF
        buffer = io.BytesIO()
        
        # Créer le document PDF
        pdf_filename = f"Thyroid_Disease_Report_{patient_data.get('name', 'Patient').replace(' ', '_')}.pdf"
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        
        # Styles pour le document
        styles = getSampleStyleSheet()
        
        # Créer des styles personnalisés
        title_style = ParagraphStyle(
            "Title",
            parent=styles["Title"],
            fontSize=14,
            textColor=colors.black,
            alignment=0,
            spaceAfter=10
        )
        
        text_style = ParagraphStyle(
            "BodyText",
            parent=styles["BodyText"],
            fontSize=10,
            leading=12,
            textColor=colors.black
        )

        current_date = datetime.now().strftime("%d/%m/%Y")
        
        # Diagnostic et résultat
        result = ""
        if patient_data.get("Result", 0) == 1:
            thyroid_type = patient_data.get("thyroid_type", "Indéterminée")
            result = f"Maladie thyroïdienne détectée - Type: {thyroid_type}"
        else:
            result = "Aucune maladie thyroïdienne détectée"
        
        # Données de test pour le rapport
        test_data = [
            ["Facteur", "Résultat"],
            ["Âge", f"{patient_data.get('age', 'N/A')} ans"],
            ["Genre", patient_data.get('gender', 'N/A')],
            ["Type de maladie", patient_data.get('thyroid_type', 'N/A')],
        ]

        # Créer le tableau des résultats
        results_table = Table(test_data, colWidths=[250, 250])
        results_table.setStyle(TableStyle([
            ('FONT', (0,0), (-1,-1), 'Helvetica'),
            ('FONTSIZE', (0,0), (-1,-1), 10),
            ('LINEBELOW', (0,0), (-1,0), 1, colors.black),
            ('LINEBELOW', (0,1), (-1,-2), 0.5, colors.grey),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 5),
            ('TOPPADDING', (0,0), (-1,-1), 5),
        ]))

        # Structure du document
        content = [
            Paragraph(f"Hôpital: {doctor_info.get('hospital', 'Centre Hospitalier')}", text_style),
            Paragraph(f"Date: {current_date}", text_style),
            Paragraph(f"Patient: {patient_data.get('name', 'Patient')}", text_style),
            Paragraph(f"Médecin: Dr. {doctor_info.get('name', 'Médecin')}", text_style),
            Spacer(1, 20),
            Paragraph("RAPPORT D'ANALYSE THYROÏDIENNE", title_style),
            Spacer(1, 10),
            Paragraph(f"<b>Diagnostic:</b> {result}", text_style),
            Spacer(1, 15),
            results_table,
            Spacer(1, 20),
            Paragraph("<b>Observations:</b>", text_style),
        ]
        
        # Préparer les observations cliniques basées sur le diagnostic
        observations = []
        
        if patient_data.get("Result", 0) == 1:
            thyroid_type = patient_data.get("thyroid_type", "").lower()
            
            if "hyperthyroïdie" in thyroid_type or "hyperthyroidie" in thyroid_type:
                observations = [
                    "Niveaux de T3 et T4 élevés",
                    "TSH basse",
                    "Possibilité de maladie de Graves ou de goitre nodulaire toxique"
                ]
            elif "hypothyroïdie" in thyroid_type or "hypothyroidie" in thyroid_type:
                observations = [
                    "Niveaux de T3 et T4 bas",
                    "TSH élevée",
                    "Possibilité de thyroïdite d'Hashimoto ou de carence en iode"
                ]
            else:
                observations = [
                    "Anomalies dans les niveaux des hormones thyroïdiennes",
                    "Des tests supplémentaires sont recommandés pour déterminer le type exact"
                ]
        else:
            observations = [
                "Tous les paramètres sont dans les limites normales."
            ]
        
        # Ajouter les observations
        for obs in observations:
            content.append(Paragraph(f"• {obs}", text_style))
            
        # Recommandations basées sur le résultat
        recommendations = []
        if patient_data.get("Result", 0) == 1:
            thyroid_type = patient_data.get("thyroid_type", "").lower()
            
            if "hyperthyroïdie" in thyroid_type or "hyperthyroidie" in thyroid_type:
                recommendations = [
                    "Consultation avec un endocrinologue",
                    "Envisager un traitement par anti-thyroïdiens",
                    "Échographie thyroïdienne recommandée",
                    "Éviter les aliments riches en iode"
                ]
            elif "hypothyroïdie" in thyroid_type or "hypothyroidie" in thyroid_type:
                recommendations = [
                    "Consultation avec un endocrinologue",
                    "Supplément de lévothyroxine à envisager",
                    "Surveillance régulière des niveaux de TSH",
                    "Régime alimentaire équilibré avec apport suffisant en iode"
                ]
            else:
                recommendations = [
                    "Consultation avec un endocrinologue",
                    "Tests complémentaires recommandés (anticorps anti-thyroïdiens, échographie)",
                    "Suivi régulier des niveaux hormonaux"
                ]
        else:
            recommendations = [
                "Aucun traitement spécifique n'est nécessaire",
                "Suivi de routine recommandé",
                "Maintenir une alimentation équilibrée"
            ]
        
        content.append(Spacer(1, 15))
        content.append(Paragraph("<b>Recommandations:</b>", text_style))
        
        # Ajouter les recommandations
        for rec in recommendations:
            content.append(Paragraph(f"• {rec}", text_style))
            
        # Ajouter la signature
        content.extend([
            Spacer(1, 30),
            Paragraph("Signature: ___________________", text_style),
            Paragraph(f"Dr. {doctor_info.get('name', 'Médecin')}", text_style),
            Paragraph(f"Date: {current_date}", text_style)
        ])

        # Construire le document
        doc.build(content)
        
        # Récupérer le contenu du buffer
        buffer.seek(0)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        
        return pdf_bytes
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération du rapport PDF thyroïdien: {e}")
        raise Exception(f"Erreur lors de la génération du rapport thyroïdien: {str(e)}")

async def generate_heart_failure_report_pdf(patient_data: Dict[str, Any], doctor_info: Dict[str, Any]) -> bytes:
    """
    Génère un rapport PDF pour l'analyse d'insuffisance cardiaque
    
    Args:
        patient_data: Données du patient
        doctor_info: Informations sur le médecin
        
    Returns:
        Contenu du PDF en bytes
    """
    try:
        # Créer un buffer pour le PDF
        buffer = io.BytesIO()
        
        # Créer le document PDF
        pdf_filename = f"Heart_Failure_Report_{patient_data.get('name', 'Patient').replace(' ', '_')}.pdf"
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        
        # Styles pour le document
        styles = getSampleStyleSheet()
        
        # Créer des styles personnalisés
        title_style = ParagraphStyle(
            "Title",
            parent=styles["Title"],
            fontSize=14,
            textColor=colors.black,
            alignment=0,
            spaceAfter=10
        )
        
        text_style = ParagraphStyle(
            "BodyText",
            parent=styles["BodyText"],
            fontSize=10,
            leading=12,
            textColor=colors.black
        )

        current_date = datetime.now().strftime("%d/%m/%Y")
        
        # Diagnostic et résultat
        result = "Insuffisance cardiaque détectée" if patient_data.get("Result", 0) == 1 else "Aucune insuffisance cardiaque détectée"
        
        # Données de test pour le rapport
        test_data = [
            ["Facteur", "Résultat"],
            ["Âge", f"{patient_data.get('age', 'N/A')} ans"],
            ["Genre", patient_data.get('gender', 'N/A')],
            ["Taux de créatinine sérique", f"{patient_data.get('creatinine', 'N/A')} mg/dL"],
            ["Taux d'éjection", f"{patient_data.get('ejection_fraction', 'N/A')} %"],
            ["Plaquettes", f"{patient_data.get('platelets', 'N/A')} kiloplatelets/mL"],
            ["Hémoglobine", f"{patient_data.get('hemoglobin', 'N/A')} g/dL"],
        ]

        # Créer le tableau des résultats
        results_table = Table(test_data, colWidths=[250, 250])
        results_table.setStyle(TableStyle([
            ('FONT', (0,0), (-1,-1), 'Helvetica'),
            ('FONTSIZE', (0,0), (-1,-1), 10),
            ('LINEBELOW', (0,0), (-1,0), 1, colors.black),
            ('LINEBELOW', (0,1), (-1,-2), 0.5, colors.grey),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 5),
            ('TOPPADDING', (0,0), (-1,-1), 5),
        ]))

        # Structure du document
        content = [
            Paragraph(f"Hôpital: {doctor_info.get('hospital', 'Centre Hospitalier')}", text_style),
            Paragraph(f"Date: {current_date}", text_style),
            Paragraph(f"Patient: {patient_data.get('name', 'Patient')}", text_style),
            Paragraph(f"Médecin: Dr. {doctor_info.get('name', 'Médecin')}", text_style),
            Spacer(1, 20),
            Paragraph("RAPPORT D'ANALYSE CARDIAQUE", title_style),
            Spacer(1, 10),
            Paragraph(f"<b>Diagnostic:</b> {result}", text_style),
            Spacer(1, 15),
            results_table,
            Spacer(1, 20),
            Paragraph("<b>Observations:</b>", text_style),
        ]
        
        # Préparer les observations cliniques basées sur le diagnostic
        observations = []
        
        if patient_data.get("Result", 0) == 1:
            # Observations pour insuffisance cardiaque détectée
            observations = [
                "Signes cliniques d'insuffisance cardiaque présents",
                "Facteurs de risque cardiovasculaires identifiés",
                "Anomalies dans les paramètres biologiques"
            ]
            
            # Observations spécifiques basées sur les paramètres
            if patient_data.get("ejection_fraction", 0) < 40:
                observations.append(f"Fraction d'éjection basse ({patient_data.get('ejection_fraction', 'N/A')}%) - indique une insuffisance cardiaque systolique")
                
            if patient_data.get("creatinine", 0) > 1.2:
                observations.append(f"Créatinine sérique élevée ({patient_data.get('creatinine', 'N/A')} mg/dL) - peut indiquer une atteinte rénale secondaire")
        else:
            observations = [
                "Aucun signe clinique d'insuffisance cardiaque identifié",
                "Paramètres biologiques dans les limites normales",
                "Fonction cardiaque préservée selon les données disponibles"
            ]
        
        # Ajouter les observations
        for obs in observations:
            content.append(Paragraph(f"• {obs}", text_style))
            
        # Recommandations basées sur le résultat
        recommendations = []
        if patient_data.get("Result", 0) == 1:
            recommendations = [
                "Consultation avec un cardiologue",
                "Échographie cardiaque recommandée",
                "Régime pauvre en sel (< 2g/jour)",
                "Limitation de l'activité physique intense",
                "Suivi régulier de la pression artérielle",
                "Éviter l'alcool et le tabac",
                "Médication à envisager: inhibiteurs de l'enzyme de conversion, bêta-bloquants, diurétiques"
            ]
        else:
            recommendations = [
                "Suivi médical de routine",
                "Maintenir une activité physique régulière",
                "Alimentation équilibrée",
                "Contrôle des facteurs de risque cardiovasculaires si présents"
            ]
        
        content.append(Spacer(1, 15))
        content.append(Paragraph("<b>Recommandations:</b>", text_style))
        
        # Ajouter les recommandations
        for rec in recommendations:
            content.append(Paragraph(f"• {rec}", text_style))
            
        # Ajouter la signature
        content.extend([
            Spacer(1, 30),
            Paragraph("Signature: ___________________", text_style),
            Paragraph(f"Dr. {doctor_info.get('name', 'Médecin')}", text_style),
            Paragraph(f"Date: {current_date}", text_style)
        ])

        # Construire le document
        doc.build(content)
        
        # Récupérer le contenu du buffer
        buffer.seek(0)
        pdf_bytes = buffer.getvalue()
        buffer.close()
        
        return pdf_bytes
        
    except Exception as e:
        logger.error(f"Erreur lors de la génération du rapport PDF d'insuffisance cardiaque: {e}")
        raise Exception(f"Erreur lors de la génération du rapport d'insuffisance cardiaque: {str(e)}")

async def save_prediction_result(prediction_data, patient_data=None):
    """
    Sauvegarde les résultats de prédiction dans MongoDB et sur la blockchain
    
    Args:
        prediction_data (dict): Les données de prédiction de l'IA
        patient_data (dict, optional): Informations sur le patient
    
    Returns:
        dict: Les détails du résultat sauvegardé
    """
    # Sauvegarde actuelle dans MongoDB
    result = await ai_results.insert_one({
        "prediction": prediction_data.get("prediction"),
        "probability": prediction_data.get("probability"),
        "timestamp": datetime.now(),
        "patient_id": patient_data.get("_id") if patient_data else None,
        "details": prediction_data.get("details", {})
    })
    
    print("========== DÉBUT SAUVEGARDE BLOCKCHAIN ==========")
    print(f"ID MongoDB sauvegardé: {result.inserted_id}")
    
    # Sauvegarde dans la blockchain
    try:
        # Récupérer les données nécessaires pour la blockchain
        patient_name = "Anonyme"
        patient_address = "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4"
        
        if patient_data:
            patient_name = patient_data.get("name", patient_data.get("firstName", "")) + " " + patient_data.get("lastName", "")
            patient_address = patient_data.get("walletAddress", "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4")
        
        print(f"Patient: {patient_name}, Adresse wallet: {patient_address}")
        
        # Formatage des données pour la blockchain
        diagnosis = prediction_data.get("prediction", "Diagnostic non disponible")
        date_str = datetime.now().strftime("%Y-%m-%d")
        
        # Préparer les données additionnelles en JSON
        additional_data = {
            "probability": prediction_data.get("probability", 0),
            "details": prediction_data.get("details", {}),
            "source": "IA Medical Platform",
            "mongoDbId": str(result.inserted_id)
        }
        
        print(f"Données pour blockchain: Diagnostic={diagnosis}, Date={date_str}")
        print(f"Données additionnelles: {json.dumps(additional_data, default=str)[:100]}...")
        
        # Initialiser la connexion blockchain
        print("Initialisation de la connexion blockchain...")
        blockchain_contract = MedicalRecordsContract()
        print(f"Contrat initialisé: {blockchain_contract}")
        print(f"Provider URL: {blockchain_contract.provider_url if hasattr(blockchain_contract, 'provider_url') else 'Non disponible'}")
        print(f"Adresse du contrat: {blockchain_contract.contract_address if hasattr(blockchain_contract, 'contract_address') else 'Non disponible'}")
        
        # Enregistrer sur la blockchain
        print(f"Tentative d'enregistrement sur la blockchain...")
        logger.info(f"Enregistrement du diagnostic {diagnosis} pour {patient_name} sur la blockchain")
        record_id = blockchain_contract.add_medical_record(
            patient_address=patient_address,
            patient_name=patient_name,
            diagnosis=diagnosis,
            date=date_str,
            additional_data=json.dumps(additional_data)
        )
        
        print(f"Résultat de l'enregistrement blockchain: ID={record_id}")
        
        # Mettre à jour le document MongoDB avec l'ID blockchain
        if record_id:
            await ai_results.update_one(
                {"_id": result.inserted_id},
                {"$set": {"blockchain_record_id": record_id}}
            )
            print(f"MongoDB mis à jour avec l'ID blockchain: {record_id}")
            logger.info(f"Diagnostic enregistré sur la blockchain avec succès, ID: {record_id}")
        else:
            print("ATTENTION: Aucun ID blockchain retourné!")
        
    except Exception as e:
        print(f"ERREUR BLOCKCHAIN: {str(e)}")
        print(f"Type d'erreur: {type(e).__name__}")
        import traceback
        print(f"Traceback: {traceback.format_exc()}")
        logger.error(f"Échec de l'enregistrement sur la blockchain: {str(e)}")
        # Ne pas bloquer le flux principal en cas d'échec blockchain
    
    print("========== FIN SAUVEGARDE BLOCKCHAIN ==========")
    
    # Retourner les informations complètes
    saved_result = await ai_results.find_one({"_id": result.inserted_id})
    return saved_result
async def save_report_to_db(report_data: Dict[str, Any]) -> Dict[str, Any]:
    """
    Sauvegarde un rapport généré dans la base de données
    
    Args:
        report_data: Données du rapport à sauvegarder
            - _id: Identifiant unique du rapport (optionnel, généré automatiquement)
            - result_id: Identifiant du résultat d'analyse
            - disease_type: Type de maladie (anemia, diabetes, heart_failure, liver, thyroid)
            - patient_id: Identifiant du patient
            - doctor_id: Identifiant du médecin qui a généré le rapport
            - generated_at: Date et heure de génération du rapport
            - pdf_name: Nom du fichier PDF
            - pdf_url: URL du fichier PDF (optionnel)
            - report_status: Statut du rapport (draft, finalized, shared)
            - metadata: Données supplémentaires (optionnel)
        
    Returns:
        Résultat de l'opération avec l'ID du rapport
    """
    try:
        # Validation des données requises
        required_fields = ["result_id", "disease_type", "patient_id", "doctor_id"]
        for field in required_fields:
            if field not in report_data:
                return {
                    "success": False,
                    "error": f"Champ obligatoire manquant: {field}"
                }
        
        # Ajouter la date de génération si elle n'est pas fournie
        if "generated_at" not in report_data:
            report_data["generated_at"] = datetime.utcnow().isoformat()
            
        # Ajouter un statut par défaut
        if "report_status" not in report_data:
            report_data["report_status"] = "finalized"
            
        # Convertir les IDs en ObjectID si nécessaire
        try:
            if not isinstance(report_data["result_id"], ObjectId) and report_data["result_id"]:
                report_data["result_id"] = ObjectId(report_data["result_id"])
        except:
            # Garder en format string si la conversion échoue
            pass
            
        if "patient_id" in report_data and report_data["patient_id"] and not isinstance(report_data["patient_id"], ObjectId):
            try:
                report_data["patient_id"] = ObjectId(report_data["patient_id"])
            except:
                # Garder en format string si la conversion échoue
                pass
                
        if "doctor_id" in report_data and report_data["doctor_id"] and not isinstance(report_data["doctor_id"], ObjectId):
            try:
                report_data["doctor_id"] = ObjectId(report_data["doctor_id"])
            except:
                # Garder en format string si la conversion échoue
                pass
        
        # Insérer le rapport dans la collection
        result = await motor_db.reports.insert_one(report_data)
        
        if not result.inserted_id:
            raise Exception("Échec de l'insertion du rapport")
        
        # Journaliser l'opération
        logger.info(f"Rapport sauvegardé avec succès: {result.inserted_id} pour le résultat {report_data.get('result_id')}")
            
        return {
            "success": True,
            "report_id": str(result.inserted_id),
            "message": "Rapport sauvegardé avec succès"
        }
    
    except Exception as e:
        logger.error(f"Erreur lors de la sauvegarde du rapport: {e}")
        return {
            "success": False,
            "error": str(e)
        }

async def register_patient_to_blockchain(patient_id: str) -> Dict[str, Any]:
    """
    Enregistre les informations d'un patient dans la blockchain
    
    Args:
        patient_id: ID du patient à enregistrer
        
    Returns:
        Dict: Résultat de l'opération
    """
    try:
        # Récupérer les informations du patient depuis MongoDB
        patient = await motor_db.patients.find_one({"_id": ObjectId(patient_id)})
        
        if not patient:
            return {
                "success": False,
                "error": "Patient non trouvé"
            }
            
        # Initialiser la connexion blockchain
        blockchain_contract = MedicalRecordsContract()
        
        # Compléter les informations médicales si elles sont manquantes
        blood_groups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]
        allergies = ["Aucune", "Pénicilline", "Lactose", "Gluten", "Arachides", "Fruits de mer", "Pollen"]
        chronic_diseases = ["Aucune", "Diabète", "Hypertension", "Asthme", "Arthrite", "Insuffisance cardiaque"]
        
        medical_info = patient.get("medical_info", {})
        if not medical_info:
            medical_info = {}
            
        # Ajouter aléatoirement des informations médicales si elles sont manquantes
        import random
        if "blood_group" not in medical_info:
            medical_info["blood_group"] = random.choice(blood_groups)
        if "allergies" not in medical_info:
            medical_info["allergies"] = random.choice(allergies)
        if "chronic_diseases" not in medical_info:
            medical_info["chronic_diseases"] = random.choice(chronic_diseases)
        if "height" not in medical_info:
            medical_info["height"] = random.randint(150, 190)  # cm
        if "weight" not in medical_info:
            medical_info["weight"] = random.randint(50, 100)  # kg
            
        # Mettre à jour les informations médicales dans MongoDB
        await motor_db.patients.update_one(
            {"_id": ObjectId(patient_id)},
            {"$set": {"medical_info": medical_info}}
        )
        
        # Préparer les données pour la blockchain
        patient_name = f"{patient.get('firstName', '')} {patient.get('lastName', '')}"
        patient_address = patient.get("walletAddress", blockchain_contract.address)  # Utiliser l'adresse admin si le patient n'a pas d'adresse
        
        # Créer un résumé JSON des informations médicales
        medical_data = json.dumps({
            "patient_id": str(patient["_id"]),
            "blood_group": medical_info.get("blood_group", ""),
            "allergies": medical_info.get("allergies", ""),
            "chronic_diseases": medical_info.get("chronic_diseases", ""),
            "height": medical_info.get("height", 0),
            "weight": medical_info.get("weight", 0),
            "timestamp": int(time.time())
        })
        
        # Enregistrer le patient dans la blockchain
        logger.info(f"Enregistrement du patient '{patient_name}' dans la blockchain")
        
        # D'abord, enregistrer le patient dans le registre des patients
        try:
            register_result = blockchain_contract.register_patient(
                patient_address,
                patient_name
            )
            logger.info(f"Patient enregistré dans le registre blockchain: {register_result}")
        except Exception as e:
            logger.warning(f"Le patient est peut-être déjà enregistré: {e}")
        
        # Ensuite, ajouter un dossier médical pour le patient
        record_id = blockchain_contract.add_medical_record(
            patient_address,
            patient_name,
            "Informations médicales générales",
            datetime.utcnow().strftime("%Y-%m-%d"),
            medical_data
        )
        
        if record_id:
            logger.info(f"Informations médicales enregistrées dans la blockchain avec ID: {record_id}")
            # Mettre à jour le patient dans MongoDB avec l'ID blockchain
            await motor_db.patients.update_one(
                {"_id": ObjectId(patient_id)},
                {"$set": {
                    "blockchain_record_id": record_id,
                    "blockchain_tx_url": f"https://sepolia.etherscan.io/tx/{record_id}"
                }}
            )
            
            return {
                "success": True,
                "message": "Patient enregistré dans la blockchain avec succès",
                "patient_id": str(patient["_id"]),
                "blockchain_record_id": record_id,
                "blockchain_tx_url": f"https://sepolia.etherscan.io/tx/{record_id}"
            }
        else:
            return {
                "success": False,
                "error": "Échec de l'enregistrement du patient dans la blockchain"
            }
            
    except Exception as e:
        logger.error(f"Erreur lors de l'enregistrement du patient dans la blockchain: {e}")
        return {
            "success": False,
            "error": str(e)
        }
