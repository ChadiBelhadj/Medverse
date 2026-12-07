from pydantic import BaseModel, Field
from typing import Optional
from datetime import datetime
from enum import Enum
from .user import PyObjectId
from bson import ObjectId

# Statut du consentement
class ConsentStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    DECLINED = "declined"
    REVOKED = "revoked"

# Schéma de base pour le consentement
class ConsentBase(BaseModel):
    patient_id: PyObjectId = Field(..., description="ID du patient")
    researcher_id: PyObjectId = Field(..., description="ID du chercheur")
    purpose: str = Field(..., description="Objectif de la recherche")
    data_description: str = Field(..., description="Description des données concernées")
    expiration_date: Optional[datetime] = Field(None, description="Date d'expiration du consentement")

# Schéma pour la création d'un consentement
class ConsentCreate(ConsentBase):
    pass

# Schéma pour la mise à jour d'un consentement (par le patient)
class ConsentUpdate(BaseModel):
    status: ConsentStatus = Field(..., description="Nouveau statut du consentement")
    notes: Optional[str] = Field(None, description="Notes ou commentaires optionnels")

# Schéma pour la réponse avec informations complètes
class ConsentResponse(ConsentBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    status: ConsentStatus = Field(default=ConsentStatus.PENDING)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None
    notes: Optional[str] = Field(None, description="Notes ou commentaires")
    
    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str
        } 