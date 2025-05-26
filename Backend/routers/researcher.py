from fastapi import APIRouter, HTTPException, status
from typing import List, Optional
from config.database import motor_db
from models.researcher import Researcher, ResearcherCreate
from bson import ObjectId
import logging

logger = logging.getLogger("researcher_router")
router = APIRouter()

def researcher_helper(researcher) -> dict:
    return {
        "id": str(researcher["_id"]),
        "name": researcher["name"],
        "age": researcher["age"],
        "gender": researcher["gender"],
        "field": researcher["field"],
        "phone": researcher["phone"],
        "email": researcher["email"],
        "notes": researcher.get("notes", ""),
        "avatar": researcher.get("avatar", "/avatars/default.jpg"),
        "lastVisit": researcher.get("lastVisit", None),
        "nextProject": researcher.get("nextProject", None),
        # Settings fields
        "comm_email": researcher.get("comm_email", True),
        "comm_sms": researcher.get("comm_sms", False),
        "comm_push": researcher.get("comm_push", True),
        "preferred_language": researcher.get("preferred_language", "en"),
        "timezone": researcher.get("timezone", "UTC"),
        "emergency_contact_name": researcher.get("emergency_contact_name"),
        "emergency_contact_relation": researcher.get("emergency_contact_relation"),
        "emergency_contact_phone": researcher.get("emergency_contact_phone"),
    }

@router.post("/", response_model=Researcher, status_code=status.HTTP_201_CREATED)
async def create_researcher(researcher: ResearcherCreate):
    res_data = researcher.dict()
    new_res = await motor_db.researchers.insert_one(res_data)
    created = await motor_db.researchers.find_one({"_id": new_res.inserted_id})
    return researcher_helper(created)

@router.get("/{researcher_id}", response_model=Researcher)
async def get_researcher(researcher_id: str):
    if not ObjectId.is_valid(researcher_id):
        raise HTTPException(status_code=400, detail="Invalid researcher ID")
    res = await motor_db.researchers.find_one({"_id": ObjectId(researcher_id)})
    if not res:
        raise HTTPException(status_code=404, detail="Researcher not found")
    return researcher_helper(res)

@router.put("/{researcher_id}", response_model=Researcher)
async def update_researcher(researcher_id: str, researcher_data: ResearcherCreate):
    if not ObjectId.is_valid(researcher_id):
        raise HTTPException(status_code=400, detail="Invalid researcher ID")
    update_data = researcher_data.dict(exclude_unset=True)
    await motor_db.researchers.update_one({"_id": ObjectId(researcher_id)}, {"$set": update_data})
    updated = await motor_db.researchers.find_one({"_id": ObjectId(researcher_id)})
    if not updated:
        raise HTTPException(status_code=404, detail="Researcher not found after update")
    return researcher_helper(updated)

@router.delete("/{researcher_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_researcher(researcher_id: str):
    if not ObjectId.is_valid(researcher_id):
        raise HTTPException(status_code=400, detail="Invalid researcher ID")
    result = await motor_db.researchers.delete_one({"_id": ObjectId(researcher_id)})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Researcher not found")
    return None 