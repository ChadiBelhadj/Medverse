import asyncio
from pymongo import MongoClient

async def add_test_patient():
    # Connect to MongoDB directly
    client = MongoClient("mongodb://localhost:27017/")
    db = client["medical_db"]  # Adjust database name if needed
    patients_collection = db["patients"]
    
    # Create test patient
    test_patient = {
        "name": "Test Patient",
        "age": 25,
        "gender": "Homme",
        "condition": "Test Condition",
        "status": "Test",
        "phone": "1234567890",
        "email": "test@test.com",
        "notes": "Added by test script",
        "assignedDoctor": "Test Doctor",
        "avatar": "/avatars/default.jpg",
        "lastVisit": "01/01/2025",
        "nextAppointment": "",
        "bloodSugar": None,
        "bloodPressure": None,
        "enzymesHépatiques": None,
        "bilirubine": None
    }
    
    # Insert the patient
    result = patients_collection.insert_one(test_patient)
    
    # Print result
    if result.inserted_id:
        print(f"SUCCESS: Added test patient with ID: {result.inserted_id}")
        print(f"Patient data: {test_patient}")
    else:
        print("FAILED: Could not add test patient")
    
    # Close connection
    client.close()

# Run the function
if __name__ == "__main__":
    asyncio.run(add_test_patient()) 