import asyncio
import motor.motor_asyncio
import sys
import logging

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

# MongoDB connection
client = motor.motor_asyncio.AsyncIOMotorClient("mongodb://localhost:27017")
db = client["medical_ai"]
doctors_logs = db["doctors_logs"]

async def check_doctor_address(address: str):
    """Check if a MetaMask address exists in the doctors_logs collection"""
    if not address:
        logger.error("No address provided")
        return False
    
    try:
        doctor = await doctors_logs.find_one({"metamaskAddress": address})
        if doctor:
            logger.info(f"Doctor found with address {address}")
            logger.info(f"Doctor details: {doctor.get('firstName')} {doctor.get('lastName')}, {doctor.get('email')}")
            return True
        else:
            logger.info(f"No doctor found with address {address}")
            return False
    except Exception as e:
        logger.error(f"Error checking doctor address: {e}")
        return False

async def list_all_doctors():
    """List all doctors in the database with their MetaMask addresses"""
    try:
        doctors = await doctors_logs.find().to_list(length=100)
        logger.info(f"Found {len(doctors)} doctors in database")
        for doctor in doctors:
            logger.info(f"Doctor: {doctor.get('firstName')} {doctor.get('lastName')}, " 
                        f"Email: {doctor.get('email')}, "
                        f"Address: {doctor.get('metamaskAddress', 'No address')}")
        return doctors
    except Exception as e:
        logger.error(f"Error listing doctors: {e}")
        return []

async def create_test_doctor(address: str):
    """Create a test doctor with the given MetaMask address"""
    try:
        # Check if the doctor with this address already exists
        existing = await doctors_logs.find_one({"metamaskAddress": address})
        if existing:
            logger.info(f"Doctor with address {address} already exists")
            return False
        
        # Create a new doctor
        doctor_data = {
            "firstName": "Test",
            "lastName": "Doctor",
            "email": "test.doctor@example.com",
            "phoneNumber": "1234567890",
            "inpeNumber": "TEST123",
            "metamaskAddress": address,
            "specialization": "General",
            "role": "doctor",
            "created_at": None,
            "patients": []
        }
        
        result = await doctors_logs.insert_one(doctor_data)
        logger.info(f"Created test doctor with ID: {result.inserted_id}")
        return True
    except Exception as e:
        logger.error(f"Error creating test doctor: {e}")
        return False

async def main():
    if len(sys.argv) < 2:
        logger.error("Please provide a command: check, list, or create")
        return
    
    command = sys.argv[1]
    
    if command == "check" and len(sys.argv) >= 3:
        address = sys.argv[2]
        logger.info(f"Checking for doctor with address: {address}")
        await check_doctor_address(address)
    elif command == "list":
        logger.info("Listing all doctors")
        await list_all_doctors()
    elif command == "create" and len(sys.argv) >= 3:
        address = sys.argv[2]
        logger.info(f"Creating test doctor with address: {address}")
        await create_test_doctor(address)
    else:
        logger.error("Invalid command. Use: check <address>, list, or create <address>")

if __name__ == "__main__":
    asyncio.run(main()) 