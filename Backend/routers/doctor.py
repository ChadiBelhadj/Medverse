from fastapi import APIRouter, HTTPException, status
from typing import List, Optional
from config.database import motor_db
from models.doctor import Doctor, DoctorCreate
from bson import ObjectId
import logging

logger = logging.getLogger("doctor_router")
router = APIRouter()

def doctor_helper(doctor) -> dict:
    return {
        "id": str(doctor["_id"]),
        "name": doctor["name"],
        "age": doctor["age"],
        "gender": doctor["gender"],
        "specialty": doctor["specialty"],
        "phone": doctor["phone"],
        "email": doctor["email"],
        "notes": doctor.get("notes", ""),
        "avatar": doctor.get("avatar", "/avatars/default.jpg"),
        "lastVisit": doctor.get("lastVisit", None),
        "nextAppointment": doctor.get("nextAppointment", None),
        # Settings fields
        "comm_email": doctor.get("comm_email", True),
        "comm_sms": doctor.get("comm_sms", False),
        "comm_push": doctor.get("comm_push", True),
        "preferred_language": doctor.get("preferred_language", "en"),
        "timezone": doctor.get("timezone", "UTC"),
        "emergency_contact_name": doctor.get("emergency_contact_name"),
        "emergency_contact_relation": doctor.get("emergency_contact_relation"),
        "emergency_contact_phone": doctor.get("emergency_contact_phone"),
    }

@router.post("/", response_model=Doctor, status_code=status.HTTP_201_CREATED)
async def create_doctor(doctor: DoctorCreate):
    doc_data = doctor.dict()
    new_doc = await motor_db.doctors.insert_one(doc_data)
    created = await motor_db.doctors.find_one({"_id": new_doc.inserted_id})
    return doctor_helper(created)

@router.get("/{doctor_id}", response_model=Doctor)
async def get_doctor(doctor_id: str):
    if not ObjectId.is_valid(doctor_id):
        raise HTTPException(status_code=400, detail="Invalid doctor ID")
    doc = await motor_db.doctors.find_one({"_id": ObjectId(doctor_id)})
    if not doc:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return doctor_helper(doc)

@router.put("/{doctor_id}", response_model=Doctor)
async def update_doctor(doctor_id: str, doctor_data: DoctorCreate):
    if not ObjectId.is_valid(doctor_id):
        raise HTTPException(status_code=400, detail="Invalid doctor ID")
    update_data = doctor_data.dict(exclude_unset=True)
    await motor_db.doctors.update_one({"_id": ObjectId(doctor_id)}, {"$set": update_data})
    updated = await motor_db.doctors.find_one({"_id": ObjectId(doctor_id)})
    if not updated:
        raise HTTPException(status_code=404, detail="Doctor not found after update")
    return doctor_helper(updated)

@router.delete("/{doctor_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_doctor(doctor_id: str):
    if not ObjectId.is_valid(doctor_id):
        raise HTTPException(status_code=400, detail="Invalid doctor ID")
    result = await motor_db.doctors.delete_one({"_id": ObjectId(doctor_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Doctor not found")
    return None 