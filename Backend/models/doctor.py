from pydantic import BaseModel, Field
from typing import Optional

class DoctorBase(BaseModel):
    name: str
    age: int
    gender: str
    specialty: str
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

class DoctorCreate(DoctorBase):
    avatar: str = "/avatars/default.jpg"
    lastVisit: Optional[str] = None
    nextAppointment: Optional[str] = None

class Doctor(DoctorBase):
    id: str
    avatar: str = "/avatars/default.jpg"
    lastVisit: Optional[str] = None
    nextAppointment: Optional[str] = None
    class Config:
        schema_extra = {
            "example": {
                "id": "60d6e566f0a5d5b6f887e2a5",
                "name": "Dr. Martin",
                "age": 50,
                "gender": "Homme",
                "specialty": "Cardiologie",
                "phone": "+212 612345679",
                "email": "martin@email.com",
                "notes": "Spécialiste en cardiologie.",
                "avatar": "/avatars/doctor1.jpg",
                "lastVisit": "10/05/2023",
                "nextAppointment": "20/07/2023",
                "comm_email": True,
                "comm_sms": False,
                "comm_push": True,
                "preferred_language": "en",
                "timezone": "UTC",
                "emergency_contact_name": "Sophie Martin",
                "emergency_contact_relation": "Fille",
                "emergency_contact_phone": "+212 612345680"
            }
        } 