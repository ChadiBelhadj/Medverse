from fastapi import APIRouter, HTTPException, Depends, Request
from typing import Optional, Any, Dict, List
from pydantic import BaseModel, EmailStr, Field
from datetime import datetime
from config.database import motor_db
import logging
import traceback

# Configure logging
logger = logging.getLogger("patients_router")

router = APIRouter(
    prefix="/patients",
    tags=["patients"]
)

class PatientBase(BaseModel):
    name: str
    age: int
    gender: str
    condition: str
    status: str
    phone: str
    email: str
    notes: Optional[str] = ""
    assignedDoctor: str
    identifier: str  # Add missing required field
    avatar: Optional[str] = "/avatars/default.jpg"
    lastVisit: Optional[str] = ""
    nextAppointment: Optional[str] = ""
    bloodSugar: Optional[float] = None
    bloodPressure: Optional[Dict[str, Any]] = None
    enzymesHépatiques: Optional[float] = None
    bilirubine: Optional[float] = None

class PatientCreate(PatientBase):
    pass

class Patient(PatientBase):
    id: str

    class Config:
        from_attributes = True

@router.post("/", response_model=Patient)
async def create_patient(request: Request, patient: PatientCreate):
    try:
        # Log the incoming request
        logger.info(f"Received patient creation request")
        
        # Convert the patient data to a dict
        patient_dict = patient.model_dump()
        
        # Ensure the collection exists
        if "patients" not in await motor_db.list_collection_names():
            await motor_db.create_collection("patients")
            logger.info("Created patients collection")
        
        # Insert the patient into the database
        result = await motor_db.patients.insert_one(patient_dict)
        logger.info(f"Inserted patient with ID: {result.inserted_id}")
        
        # Get the created patient
        created_patient = await motor_db.patients.find_one({"_id": result.inserted_id})
        
        if created_patient:
            # Convert ObjectId to string
            created_patient["id"] = str(created_patient.pop("_id"))
            logger.info(f"Successfully created patient")
            return created_patient
        else:
            logger.error("Failed to retrieve created patient")
            raise HTTPException(status_code=500, detail="Failed to create patient")
            
    except Exception as e:
        logger.error(f"Error creating patient: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(
            status_code=400,
            detail=f"Failed to create patient: {str(e)}"
        )

@router.get("/", response_model=List[Dict[str, Any]])
async def get_patients():
    try:
        logger.info("Getting all patients")
        
        # Simplified query - just get all documents
        cursor = motor_db.patients.find()
        
        # Convert to list with proper ID handling
        patients = []
        async for doc in cursor:
            # Convert ObjectId to string
            doc["id"] = str(doc.pop("_id"))
            patients.append(doc)
            
        logger.info(f"Retrieved {len(patients)} patients successfully")
        return patients
        
    except Exception as e:
        logger.error(f"Error retrieving patients: {str(e)}")
        logger.error(traceback.format_exc())
        raise HTTPException(
            status_code=500, 
            detail=f"Erreur lors de la récupération des patients: {str(e)}"
        )

@router.get("/{patient_id}", response_model=Dict[str, Any])
async def get_patient(patient_id: str):
    try:
        from bson import ObjectId
        patient = await motor_db.patients.find_one({"_id": ObjectId(patient_id)})
        if patient:
            patient["id"] = str(patient.pop("_id"))
            
            # Make sure all fields exist with default values if missing
            for field in ["age", "gender", "condition", "status", "phone", "email", 
                         "notes", "assignedDoctor", "avatar", "lastVisit", 
                         "nextAppointment", "bloodSugar", "bloodPressure", 
                         "enzymesHépatiques", "bilirubine"]:
                if field not in patient:
                    patient[field] = None
                    
            return patient
        raise HTTPException(status_code=404, detail="Patient not found")
    except Exception as e:
        logger.error(f"Error getting patient: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.put("/{patient_id}", response_model=Dict[str, Any])
async def update_patient(patient_id: str, patient: PatientCreate):
    try:
        from bson import ObjectId
        patient_dict = patient.model_dump()
        result = await motor_db.patients.update_one(
            {"_id": ObjectId(patient_id)},
            {"$set": patient_dict}
        )
        if result.modified_count:
            updated_patient = await motor_db.patients.find_one({"_id": ObjectId(patient_id)})
            updated_patient["id"] = str(updated_patient.pop("_id"))
            return updated_patient
        raise HTTPException(status_code=404, detail="Patient not found")
    except Exception as e:
        logger.error(f"Error updating patient: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))

@router.delete("/{patient_id}")
async def delete_patient(patient_id: str):
    try:
        from bson import ObjectId
        result = await motor_db.patients.delete_one({"_id": ObjectId(patient_id)})
        if result.deleted_count:
            return {"message": "Patient deleted successfully"}
        raise HTTPException(status_code=404, detail="Patient not found")
    except Exception as e:
        logger.error(f"Error deleting patient: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e)) 