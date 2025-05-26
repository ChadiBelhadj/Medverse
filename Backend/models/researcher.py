from pydantic import BaseModel, Field
from typing import Optional

class ResearcherBase(BaseModel):
    name: str
    age: int
    gender: str
    field: str
    phone: str
    email: str
    notes: str = ""
    # Settings fields
    comm_email: Optional[bool] = True
    comm_sms: Optional[bool] = False
    comm_push: Optional[bool] = True
    preferred_language: Optional[str] = 'en'
    timezone: Optional[str] = 'UTC'
    emergency_contact_name: Optional[str] = None
    emergency_contact_relation: Optional[str] = None
    emergency_contact_phone: Optional[str] = None

class ResearcherCreate(ResearcherBase):
    avatar: str = "/avatars/default.jpg"
    lastVisit: Optional[str] = None
    nextProject: Optional[str] = None

class Researcher(ResearcherBase):
    id: str
    avatar: str = "/avatars/default.jpg"
    lastVisit: Optional[str] = None
    nextProject: Optional[str] = None
    class Config:
        schema_extra = {
            "example": {
                "id": "60d6e566f0a5d5b6f887e2a6",
                "name": "Dr. Alice Dupont",
                "age": 38,
                "gender": "Femme",
                "field": "Bioinformatique",
                "phone": "+212 612345681",
                "email": "alice.dupont@email.com",
                "notes": "Spécialiste en IA médicale.",
                "avatar": "/avatars/researcher1.jpg",
                "lastVisit": "15/05/2023",
                "nextProject": "Genome AI",
                "comm_email": True,
                "comm_sms": False,
                "comm_push": True,
                "preferred_language": "en",
                "timezone": "UTC",
                "emergency_contact_name": "Jean Dupont",
                "emergency_contact_relation": "Mari",
                "emergency_contact_phone": "+212 612345682"
            }
        } 