from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from .user import PyObjectId
from bson import ObjectId

# Schéma de base pour les résultats d'analyse IA
class AIResultBase(BaseModel):
    image_id: PyObjectId = Field(..., description="ID de l'image analysée")
    model_name: str = Field(..., description="Nom du modèle d'IA utilisé")
    model_version: str = Field(..., description="Version du modèle d'IA")
    prediction: Dict[str, Any] = Field(..., description="Prédiction principale")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Niveau de confiance (0-1)")
    processing_time: float = Field(..., description="Temps de traitement en secondes")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Métadonnées supplémentaires")

# Schéma pour la création d'un résultat d'analyse IA
class AIResultCreate(AIResultBase):
    pass

# Schéma pour la mise à jour d'un résultat d'analyse IA (validation médicale)
class AIResultUpdate(BaseModel):
    doctor_notes: Optional[str] = None
    doctor_validation: Optional[bool] = None

# Schéma pour la réponse avec informations complètes
class AIResultResponse(AIResultBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    user_id: PyObjectId = Field(..., description="ID de l'utilisateur ayant demandé l'analyse")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    visualization_paths: Optional[List[str]] = Field(default_factory=list, description="Chemins des visualisations générées")
    doctor_validated: bool = Field(default=False, description="Si le résultat a été validé par un médecin")
    doctor_id: Optional[PyObjectId] = Field(None, description="ID du médecin validateur")
    doctor_notes: Optional[str] = Field(None, description="Notes du médecin")
    
    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str
        } 