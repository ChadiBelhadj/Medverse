import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from bson import ObjectId
from datetime import datetime
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# The wallet address to add
WALLET_ADDRESS = "0xac5cdd914fa9968e5966ae768d7dfc7f1aa3dfd4"

async def add_doctor_wallet():
    # Connect to MongoDB
    client = AsyncIOMotorClient("mongodb://localhost:27017")
    db = client["medical_ai"]
    doctors_logs = db["doctors_logs"]
    
    try:
        # Check if the wallet already exists
        existing = await doctors_logs.find_one({"metamaskAddress": WALLET_ADDRESS})
        if existing:
            logger.info(f"Doctor with address {WALLET_ADDRESS} already exists")
            return
        
        # Create a new doctor record
        doctor_id = str(ObjectId())
        doctor_record = {
            "_id": doctor_id,
            "firstName": "Test",
            "lastName": "Doctor",
            "name": "Test Doctor",
            "email": "test.doctor@example.com",
            "phoneNumber": "1234567890",
            "inpeNumber": "TEST123",
            "metamaskAddress": WALLET_ADDRESS,
            "specialization": "General",
            "role": "doctor",
            "created_at": datetime.utcnow(),
            "patients": []
        }
        
        # Insert the record
        result = await doctors_logs.insert_one(doctor_record)
        logger.info(f"Added doctor with wallet {WALLET_ADDRESS}, ID: {result.inserted_id}")
    except Exception as e:
        logger.error(f"Error adding doctor wallet: {e}")

if __name__ == "__main__":
    asyncio.run(add_doctor_wallet()) 