"""
Routes pour l'interaction avec la blockchain et la gestion des dossiers médicaux
"""
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from typing import Optional, List, Dict, Any
import json
from datetime import datetime
from pydantic import BaseModel, Field

# Import des modules internes
from ..blockchain.contract_interface import MedicalRecordsContract
from ..schemas.auth import get_current_doctor, Doctor, get_current_user, User
import logging

# Initialisation du logger
logger = logging.getLogger(__name__)

# Initialisation du router
router = APIRouter(
    prefix="/blockchain",
    tags=["blockchain"],
    responses={404: {"description": "Not found"}},
)

# Modèles de données
class MedicalRecordCreate(BaseModel):
    """Modèle pour la création d'un nouveau dossier médical"""
    nom: str = Field(..., description="Nom du patient")
    diagnostic: str = Field(..., description="Diagnostic médical")
    date: str = Field(..., description="Date de la consultation (YYYY-MM-DD)")
    donnees_supplementaires: Optional[Dict[str, Any]] = Field(None, 
                                                          description="Données supplémentaires au format JSON")
    adresse_patient: Optional[str] = Field(None, 
                                        description="Adresse Ethereum du patient (si disponible)")

class MedicalRecordResponse(BaseModel):
    """Modèle pour la réponse après création d'un dossier médical"""
    id: str = Field(..., description="ID unique du dossier médical")
    nom: str = Field(..., description="Nom du patient")
    diagnostic: str = Field(..., description="Diagnostic médical")
    date: str = Field(..., description="Date de la consultation")
    medecin: str = Field(..., description="Adresse du médecin qui a créé le dossier")
    timestamp: int = Field(..., description="Timestamp de création")
    transaction_hash: Optional[str] = Field(None, description="Hash de la transaction Ethereum")

class PatientConsent(BaseModel):
    """Modèle pour mettre à jour le consentement d'un patient"""
    adresse_medecin: str = Field(..., description="Adresse Ethereum du médecin")
    consentement: bool = Field(..., description="True pour donner le consentement, False pour le retirer")

# Initialisation du contrat
contract = MedicalRecordsContract()

@router.post("/dossier", response_model=MedicalRecordResponse, status_code=status.HTTP_201_CREATED)
async def creer_dossier(
    dossier: MedicalRecordCreate,
    current_doctor: Doctor = Depends(get_current_doctor)
):
    """
    Crée un nouveau dossier médical et l'enregistre sur la blockchain
    
    Requiert l'authentification en tant que médecin
    """
    try:
        # Préparer les données supplémentaires
        additional_data = "{}"
        if dossier.donnees_supplementaires:
            additional_data = json.dumps(dossier.donnees_supplementaires)
        
        # Adresse du patient (utiliser une adresse par défaut si non fournie)
        patient_address = dossier.adresse_patient if dossier.adresse_patient else "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4"
        
        # Enregistrer sur la blockchain
        logger.info(f"Enregistrement du dossier pour {dossier.nom} sur la blockchain")
        record_id = contract.add_medical_record(
            patient_address,
            dossier.nom,
            dossier.diagnostic,
            dossier.date,
            additional_data
        )
        
        if not record_id:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Échec de l'enregistrement sur la blockchain"
            )
        
        # Récupérer les informations complètes du dossier
        record_data = contract.get_record(record_id)
        
        # Réponse
        return {
            "id": record_id,
            "nom": record_data["patientName"],
            "diagnostic": record_data["diagnosis"],
            "date": record_data["date"],
            "medecin": record_data["doctorAddress"],
            "timestamp": record_data["timestamp"],
            "transaction_hash": None  # Pour le moment, on ne stocke pas le hash
        }
    
    except PermissionError as e:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(e)
        )
    
    except Exception as e:
        logger.error(f"Erreur lors de la création du dossier sur la blockchain: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la création du dossier: {str(e)}"
        )

@router.get("/dossier/{record_id}", response_model=MedicalRecordResponse)
async def obtenir_dossier(
    record_id: str,
    current_user: User = Depends(get_current_user)
):
    """
    Récupère les informations d'un dossier médical depuis la blockchain
    
    Requiert l'authentification (médecin ou patient concerné)
    """
    try:
        # Récupérer le dossier depuis la blockchain
        record_data = contract.get_record(record_id)
        
        return {
            "id": record_id,
            "nom": record_data["patientName"],
            "diagnostic": record_data["diagnosis"],
            "date": record_data["date"],
            "medecin": record_data["doctorAddress"],
            "timestamp": record_data["timestamp"],
            "transaction_hash": None
        }
    
    except Exception as e:
        logger.error(f"Erreur lors de la récupération du dossier: {e}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dossier introuvable ou accès non autorisé: {str(e)}"
        )

@router.get("/dossiers/patient/{patient_address}", response_model=List[str])
async def obtenir_dossiers_patient(
    patient_address: str,
    current_doctor: Doctor = Depends(get_current_doctor)
):
    """
    Récupère tous les IDs des dossiers d'un patient
    
    Requiert l'authentification en tant que médecin autorisé
    """
    try:
        # Vérifier si le médecin a accès aux dossiers de ce patient
        has_access = contract.check_doctor_access(current_doctor.metamaskAddress, patient_address)
        
        if not has_access:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Vous n'avez pas accès aux dossiers de ce patient"
            )
        
        # Récupérer les IDs des dossiers
        record_ids = contract.get_patient_records(patient_address)
        
        return record_ids
    
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des dossiers du patient: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la récupération des dossiers: {str(e)}"
        )

@router.post("/consentement", status_code=status.HTTP_200_OK)
async def mettre_a_jour_consentement(
    consentement: PatientConsent,
    current_user: User = Depends(get_current_user)
):
    """
    Met à jour le consentement d'un patient pour un médecin
    
    Requiert l'authentification en tant que patient
    """
    try:
        # Vérifier que l'utilisateur est un patient avec une adresse wallet
        if current_user.role != "patient" or not hasattr(current_user, "walletAddress") or not current_user.walletAddress:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cette action nécessite un compte patient avec une adresse de portefeuille"
            )
        
        # On devrait avoir la clé privée du patient pour cette opération
        # Pour simplifier, on utiliserait un mécanisme de délégation ou une API spéciale
        # ici on simule avec un message d'erreur expliquant la limitation
        
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail="La mise à jour du consentement nécessite l'intégration complète avec MetaMask. Utilisez plutôt l'interface web."
        )
        
    except Exception as e:
        logger.error(f"Erreur lors de la mise à jour du consentement: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Erreur lors de la mise à jour du consentement: {str(e)}"
        ) 