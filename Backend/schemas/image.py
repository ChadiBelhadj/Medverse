from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from datetime import datetime
from enum import Enum
from .user import PyObjectId
from bson import ObjectId

# Énumération des types d'images médicales
class ImageType(str, Enum):
    XRAY = "xray"
    MRI = "mri"
    CT = "ct"
    ULTRASOUND = "ultrasound"
    PATHOLOGY = "pathology"
    OTHER = "other"

# Énumération des parties du corps
class BodyPart(str, Enum):
    HEAD = "head"
    CHEST = "chest"
    ABDOMEN = "abdomen"
    PELVIS = "pelvis"
    SPINE = "spine"
    LIMB = "limb"
    FULL_BODY = "full_body"
    OTHER = "other"

# Schéma de base pour les images médicales
class ImageBase(BaseModel):
    title: str = Field(..., description="Titre de l'image")
    description: Optional[str] = Field(None, description="Description de l'image")
    image_type: ImageType = Field(..., description="Type d'image médicale")
    body_part: BodyPart = Field(..., description="Partie du corps concernée")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Métadonnées supplémentaires")

# Schéma pour la création d'une image (par formulaire)
class ImageCreate(ImageBase):
    pass

# Schéma pour la mise à jour d'une image
class ImageUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    image_type: Optional[ImageType] = None
    body_part: Optional[BodyPart] = None
    metadata: Optional[Dict[str, Any]] = None

# Schéma pour la réponse avec informations complètes
class ImageResponse(ImageBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    owner_id: PyObjectId = Field(..., description="ID de l'utilisateur propriétaire")
    file_path: str = Field(..., description="Chemin d'accès au fichier")
    file_size: int = Field(..., description="Taille du fichier en octets")
    file_type: str = Field(..., description="Type MIME du fichier")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None
    extracted_text: Optional[str] = Field(None, description="Texte extrait par OCR")
    has_ai_analysis: bool = Field(default=False, description="Si l'image a été analysée par IA")
    
    class Config:
        allow_population_by_field_name = True
        arbitrary_types_allowed = True
        json_encoders = {
            ObjectId: str
        } 