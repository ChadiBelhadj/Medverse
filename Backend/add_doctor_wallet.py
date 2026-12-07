from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
import uvicorn
from datetime import datetime
import motor.motor_asyncio
import logging
from bson import ObjectId

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# MongoDB connection
client = motor.motor_asyncio.AsyncIOMotorClient("mongodb://localhost:27017")
db = client["medical_ai"]
doctors_logs = db["doctors_logs"]

app = FastAPI()

class DoctorWallet(BaseModel):
    metamask_address: str

@app.post("/add-doctor-wallet")
async def add_doctor_wallet(doctor_data: DoctorWallet):
    try:
        # Check if the address is already registered
        existing = await doctors_logs.find_one({"metamaskAddress": doctor_data.metamask_address})
        if existing:
            return {"status": "success", "message": "Doctor already exists with this address"}
        
        # Create a new doctor
        doctor_id = str(ObjectId())
        doctor_record = {
            "_id": doctor_id,
            "firstName": "Test",
            "lastName": "Doctor",
            "name": "Test Doctor",
            "email": "test.doctor@example.com",
            "phoneNumber": "1234567890",
            "inpeNumber": "TEST123",
            "metamaskAddress": doctor_data.metamask_address,
            "specialization": "General",
            "role": "doctor",
            "created_at": datetime.utcnow(),
            "patients": []
        }
        
        await doctors_logs.insert_one(doctor_record)
        logger.info(f"Created doctor with address: {doctor_data.metamask_address}")
        
        return {
            "status": "success",
            "message": "Doctor created successfully",
            "doctor_id": doctor_id
        }
    except Exception as e:
        logger.error(f"Error creating doctor: {e}")
        raise HTTPException(status_code=500, detail=f"Error creating doctor: {str(e)}")

@app.get("/check-doctor-wallet/{address}")
async def check_doctor_wallet(address: str):
    try:
        doctor = await doctors_logs.find_one({"metamaskAddress": address})
        if doctor:
            return {
                "status": "success",
                "exists": True,
                "name": doctor.get("name", "Unknown"),
                "email": doctor.get("email", "")
            }
        else:
            return {
                "status": "success",
                "exists": False
            }
    except Exception as e:
        logger.error(f"Error checking doctor: {e}")
        raise HTTPException(status_code=500, detail=f"Error checking doctor: {str(e)}")

@app.get("/list-doctors")
async def list_doctors():
    try:
        doctors = await doctors_logs.find().to_list(length=100)
        result = []
        for doctor in doctors:
            result.append({
                "id": str(doctor.get("_id", "")),
                "name": doctor.get("name", "Unknown"),
                "email": doctor.get("email", ""),
                "metamaskAddress": doctor.get("metamaskAddress", "")
            })
        return {
            "status": "success",
            "count": len(result),
            "doctors": result
        }
    except Exception as e:
        logger.error(f"Error listing doctors: {e}")
        raise HTTPException(status_code=500, detail=f"Error listing doctors: {str(e)}")

if __name__ == "__main__":
    uvicorn.run("add_doctor_wallet:app", host="0.0.0.0", port=8001, reload=True) 