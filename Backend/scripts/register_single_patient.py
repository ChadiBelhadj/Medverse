#!/usr/bin/env python3
"""
Script pour enregistrer un patient spécifique dans la blockchain.
Ce script accepte l'ID du patient en paramètre.
Utilisez ce script quand vous avez besoin d'enregistrer un seul patient, 
par exemple après avoir rechargé votre compte en ETH.
"""
import sys
import os
import asyncio
import random
import logging
import json
from datetime import datetime, timedelta
from pathlib import Path

# Configurer le logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.StreamHandler(sys.stdout),
        logging.FileHandler('single_patient_registration.log')
    ]
)
logger = logging.getLogger("blockchain_register")

# Appliquer le patch pour Crypto
def fix_crypto_imports():
    try:
        import Cryptodome
        try:
            import Crypto
        except ImportError:
            sys.modules['Crypto'] = sys.modules['Cryptodome']
            logger.info("Patch appliqué: Cryptodome est maintenant accessible via Crypto")
        return True
    except ImportError:
        logger.error("ERREUR: Ni Crypto ni Cryptodome n'ont pu être importés")
        return False

# Appliquer le patch
if not fix_crypto_imports():
    logger.error("Impossible d'appliquer le patch Crypto")
    sys.exit(1)

# Ajouter le répertoire parent au chemin de recherche des modules
parent_dir = Path(__file__).parent.parent
sys.path.append(str(parent_dir))

# Importer les modules nécessaires
try:
    from config.database import motor_db, patients
    from blockchain.contract_interface import MedicalRecordsContract
    from bson import ObjectId
    import time
    logger.info("Modules importés avec succès")
except ImportError as e:
    logger.error(f"Erreur lors de l'importation des modules: {e}")
    sys.exit(1)

async def register_patient_blockchain(patient_id: str):
    """
    Enregistre un patient dans la blockchain avec ses informations médicales.
    Les informations manquantes sont générées aléatoirement.
    
    Args:
        patient_id: ID du patient à enregistrer
    
    Returns:
        Dict: Résultat de l'opération
    """
    try:
        # Récupérer les informations du patient depuis MongoDB
        patient = await patients.find_one({"_id": ObjectId(patient_id)})
        
        if not patient:
            logger.error(f"Patient non trouvé: {patient_id}")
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
        medications = ["Aucun", "Aspirine", "Paracétamol", "Insuline", "Antibiotiques", "Antihypertenseurs", "Statines"]
        vaccine_status = ["À jour", "Incomplet", "Non vacciné"]
        doctors = ["Dr. Martin", "Dr. Dupont", "Dr. Saidi", "Dr. Benali", "Dr. Johnson"]
        
        medical_info = patient.get("medical_info", {})
        if not medical_info:
            medical_info = {}
            
        # Ajouter aléatoirement des informations médicales si elles sont manquantes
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
            
        # Ajouter des informations médicales supplémentaires
        if "blood_pressure" not in medical_info:
            systolic = random.randint(100, 140)
            diastolic = random.randint(60, 90)
            medical_info["blood_pressure"] = f"{systolic}/{diastolic}"
        if "glucose_level" not in medical_info:
            medical_info["glucose_level"] = round(random.uniform(70, 120), 1)  # mg/dL
        if "cholesterol" not in medical_info:
            medical_info["cholesterol"] = round(random.uniform(150, 240), 1)  # mg/dL
        if "medications" not in medical_info:
            medical_info["medications"] = random.choice(medications)
        if "last_checkup" not in medical_info:
            # Date aléatoire des 6 derniers mois
            days_ago = random.randint(1, 180)
            last_checkup = (datetime.now() - timedelta(days=days_ago)).strftime("%Y-%m-%d")
            medical_info["last_checkup"] = last_checkup
        if "vaccine_status" not in medical_info:
            medical_info["vaccine_status"] = random.choice(vaccine_status)
        if "primary_doctor" not in medical_info:
            medical_info["primary_doctor"] = random.choice(doctors)
        if "medical_history" not in medical_info:
            history_conditions = []
            # 30% de chance d'avoir une fracture dans l'historique
            if random.random() < 0.3:
                history_conditions.append("Fracture osseuse")
            # 20% de chance d'avoir eu une chirurgie
            if random.random() < 0.2:
                history_conditions.append("Chirurgie")
            # 10% de chance d'avoir eu une hospitalisation
            if random.random() < 0.1:
                history_conditions.append("Hospitalisation")
                
            if not history_conditions:
                medical_info["medical_history"] = "Aucun antécédent notable"
            else:
                medical_info["medical_history"] = ", ".join(history_conditions)
            
        # Mettre à jour les informations médicales dans MongoDB
        await patients.update_one(
            {"_id": ObjectId(patient_id)},
            {"$set": {"medical_info": medical_info}}
        )
        
        # Préparer les données pour la blockchain
        patient_name = f"{patient.get('firstName', '')} {patient.get('lastName', '')}"
        if not patient_name.strip():
            patient_name = patient.get('name', 'Patient anonyme')
            
        patient_address = patient.get("walletAddress", blockchain_contract.address)  # Utiliser l'adresse admin si le patient n'a pas d'adresse
        
        # Créer un résumé JSON des informations médicales
        medical_data = json.dumps({
            "patient_id": str(patient["_id"]),
            "blood_group": medical_info.get("blood_group", ""),
            "allergies": medical_info.get("allergies", ""),
            "chronic_diseases": medical_info.get("chronic_diseases", ""),
            "height": medical_info.get("height", 0),
            "weight": medical_info.get("weight", 0),
            "blood_pressure": medical_info.get("blood_pressure", "120/80"),
            "glucose_level": medical_info.get("glucose_level", 0),
            "cholesterol": medical_info.get("cholesterol", 0),
            "medications": medical_info.get("medications", ""),
            "last_checkup": medical_info.get("last_checkup", ""),
            "vaccine_status": medical_info.get("vaccine_status", ""),
            "primary_doctor": medical_info.get("primary_doctor", ""),
            "medical_history": medical_info.get("medical_history", ""),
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
            "Informations medicales generales",
            datetime.now().strftime("%Y-%m-%d"),
            medical_data
        )
        
        if record_id:
            logger.info(f"Informations médicales enregistrées dans la blockchain avec ID: {record_id}")
            # Mettre à jour le patient dans MongoDB avec l'ID blockchain
            await patients.update_one(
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
                "patient_name": patient_name,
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

async def main():
    """
    Fonction principale du script
    """
    # Vérifier si un ID patient a été fourni en argument
    if len(sys.argv) < 2:
        logger.error("Erreur: Vous devez spécifier l'ID du patient")
        print("Usage: python register_single_patient.py <id_patient>")
        sys.exit(1)
    
    patient_id = sys.argv[1]
    logger.info(f"Démarrage de l'enregistrement blockchain pour le patient {patient_id}...")
    
    try:
        # Vérifier que l'ID patient existe
        patient = await patients.find_one({"_id": ObjectId(patient_id)})
        if not patient:
            logger.error(f"Patient non trouvé: {patient_id}")
            sys.exit(1)
            
        patient_name = f"{patient.get('firstName', '')} {patient.get('lastName', '')}"
        if not patient_name.strip():
            patient_name = patient.get('name', 'Patient anonyme')
            
        logger.info(f"Patient trouvé: {patient_name}")
        
        # Enregistrer le patient dans la blockchain
        result = await register_patient_blockchain(patient_id)
        
        if result.get("success", False):
            logger.info(f"Patient {patient_id} enregistré avec succès")
            logger.info(f"ID blockchain: {result.get('blockchain_record_id')}")
            logger.info(f"URL Etherscan: {result.get('blockchain_tx_url')}")
        else:
            logger.error(f"Échec de l'enregistrement: {result.get('error', 'Erreur inconnue')}")
            sys.exit(1)
            
        logger.info("Script terminé avec succès")
    except Exception as e:
        logger.error(f"Erreur lors de l'exécution du script: {e}")
        sys.exit(1)
    finally:
        # Fermer la connexion à MongoDB
        motor_db.client.close()
        logger.info("Connexion MongoDB fermée")

if __name__ == "__main__":
    # Exécuter le script de manière asynchrone
    asyncio.run(main()) 