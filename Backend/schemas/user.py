from pydantic import BaseModel, Field, EmailStr, validator
from typing import Optional, List, Any, ClassVar
from enum import Enum
from datetime import datetime
from bson import ObjectId

# Classe pour gérer les ObjectId de MongoDB
class PyObjectId(ObjectId):
    @classmethod
    def __get_validators__(cls):
        yield cls.validate

    @classmethod
    def validate(cls, v):
        if not ObjectId.is_valid(v):
            raise ValueError("ObjectId invalide")
        return ObjectId(v)

    @classmethod
    def __get_pydantic_json_schema__(cls, _schema_generator, _field_schema) -> None:
        """Personnaliser le schéma JSON pour cet objet."""
        return {"type": "string"}

# Énumération des rôles possibles
class UserRole(str, Enum):
    PATIENT = "patient"
    DOCTOR = "doctor"
    RESEARCHER = "researcher"
    ADMIN = "admin"

# Schéma de base pour l'utilisateur
class UserBase(BaseModel):
    email: str = Field(..., description="Email de l'utilisateur")
    role: UserRole = Field(..., description="Rôle de l'utilisateur")
    name: str = Field(..., description="Nom complet de l'utilisateur")
    
    @validator("email")
    def email_valid(cls, v):
        if not "@" in v:
            raise ValueError("Format d'email invalide")
        return v.lower()

# Schéma pour la création d'un utilisateur
class UserCreate(UserBase):
    password: str = Field(..., min_length=8, description="Mot de passe (min 8 caractères)")
    organization: Optional[str] = Field(None, description="Organisation ou hôpital")

# Schéma pour la connexion d'un utilisateur
class UserLogin(BaseModel):
    email: str = Field(...)
    password: str = Field(...)

# Schéma pour la mise à jour d'un utilisateur
class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    organization: Optional[str] = None
    password: Optional[str] = None
    profile_picture: Optional[str] = None

# Schéma pour la réponse (sans mot de passe)
class UserResponse(UserBase):
    id: PyObjectId = Field(default_factory=PyObjectId, alias="_id")
    organization: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: Optional[datetime] = None
    profile_picture: Optional[str] = None
    is_active: bool = True
    
    model_config = {
        "populate_by_name": True,
        "arbitrary_types_allowed": True,
        "json_encoders": {ObjectId: str}
    } 