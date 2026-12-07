from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime

class PatientBase(BaseModel):
    """Schéma de base pour les données patient"""
    name: str
    age: int
    gender: str
    condition: str
    status: str = "Nouveau"
    phone: str
    email: str
    notes: str = ""
    assignedDoctor: str
    identifier: str  # CIN/Passport number
    walletAddress: Optional[str] = None  # Adresse wallet pour connexion
    # New settings fields
    comm_email: Optional[bool] = True
    comm_sms: Optional[bool] = False
    comm_push: Optional[bool] = True
    preferred_language: Optional[str] = 'en'
    timezone: Optional[str] = 'UTC'
    emergency_contact_name: Optional[str] = None
    emergency_contact_relation: Optional[str] = None
    emergency_contact_phone: Optional[str] = None
    
    @validator('age', pre=True)
    def validate_age(cls, v):
        """Convertit l'âge en entier si c'est une chaîne"""
        if isinstance(v, str) and v.strip():
            try:
                return int(v)
            except ValueError:
                raise ValueError('L\'âge doit être un nombre entier')
        return v

class PatientCreate(PatientBase):
    """Schéma pour la création d'un patient"""
    avatar: str = "/avatars/default.jpg"
    lastVisit: Optional[str] = None
    nextAppointment: Optional[str] = None
    
    # Champs spécifiques selon la condition
    bloodSugar: Optional[str] = None
    bloodPressure: Optional[str] = None
    enzymesHépatiques: Optional[str] = None
    bilirubine: Optional[str] = None

class Patient(PatientBase):
    """Schéma complet d'un patient avec ID"""
    id: str
    avatar: str = "/avatars/default.jpg"
    lastVisit: str
    nextAppointment: Optional[str] = None
    
    # Champs spécifiques selon la condition
    bloodSugar: Optional[str] = None
    bloodPressure: Optional[str] = None
    enzymesHépatiques: Optional[str] = None
    bilirubine: Optional[str] = None
    
    class Config:
        schema_extra = {
            "example": {
                "id": "60d6e566f0a5d5b6f887e2a4",
                "name": "Mohammed Amine",
                "age": 42,
                "gender": "Homme",
                "condition": "Diabète",
                "status": "Stable",
                "phone": "+212 612345678",
                "email": "mohammed.amine@email.com",
                "notes": "Diabète de type 2, sous traitement régulier",
                "assignedDoctor": "Dr. Martin",
                "identifier": "C12345678",
                "avatar": "/avatars/patient1.jpg",
                "lastVisit": "12/05/2023",
                "nextAppointment": "24/07/2023",
                "bloodSugar": "132 mg/dL",
                "bloodPressure": "130/85",
                "walletAddress": "0x1234567890abcdef1234567890abcdef12345678",
                # New settings fields
                "comm_email": True,
                "comm_sms": False,
                "comm_push": True,
                "preferred_language": "en",
                "timezone": "UTC",
                "emergency_contact_name": "Fatima Amine",
                "emergency_contact_relation": "Soeur",
                "emergency_contact_phone": "+212 612345679"
            }
        } 