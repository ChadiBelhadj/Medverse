"""
Script to add test data for doctors and researchers to the MongoDB database.
Run this script to create test users with valid ObjectIds.
"""

import asyncio
import sys
import os
import pymongo
from bson import ObjectId
from datetime import datetime

# Add the parent directory to sys.path to import from the project
script_dir = os.path.dirname(os.path.abspath(__file__))
parent_dir = os.path.dirname(script_dir)
sys.path.append(parent_dir)

# Import database connection
from config.database import MONGODB_URL

async def add_test_data():
    """Add test data for doctors and researchers to the database."""
    try:
        # Connect to MongoDB
        client = pymongo.MongoClient(MONGODB_URL)
        db = client.get_database()
        
        # Check if collections exist, create if they don't
        collections = db.list_collection_names()
        if "doctors" not in collections:
            db.create_collection("doctors")
            print("Created doctors collection")
        
        if "researchers" not in collections:
            db.create_collection("researchers")
            print("Created researchers collection")
        
        # Add a test doctor if it doesn't exist
        existing_doctor = db.doctors.find_one({"email": "dr.martin@example.com"})
        if not existing_doctor:
            doctor_id = ObjectId()
            doctor = {
                "_id": doctor_id,
                "name": "Dr. Martin",
                "age": 45,
                "gender": "Male",
                "specialty": "Cardiology",
                "phone": "+212 612345679",
                "email": "dr.martin@example.com",
                "notes": "Specialist in heart diseases.",
                "avatar": "/avatars/doctor1.jpg",
                "lastVisit": "10/05/2023",
                "nextAppointment": "20/07/2023",
                "comm_email": True,
                "comm_sms": False,
                "comm_push": True,
                "preferred_language": "en",
                "timezone": "UTC",
                "emergency_contact_name": "Sophie Martin",
                "emergency_contact_relation": "Daughter",
                "emergency_contact_phone": "+212 612345680"
            }
            result = db.doctors.insert_one(doctor)
            print(f"Added test doctor with ID: {result.inserted_id}")
        else:
            print(f"Test doctor already exists with ID: {existing_doctor['_id']}")
        
        # Add a test researcher if it doesn't exist
        existing_researcher = db.researchers.find_one({"email": "alice.dupont@example.com"})
        if not existing_researcher:
            researcher_id = ObjectId()
            researcher = {
                "_id": researcher_id,
                "name": "Dr. Alice Dupont",
                "age": 38,
                "gender": "Female",
                "field": "Bioinformatics",
                "phone": "+212 612345681",
                "email": "alice.dupont@example.com",
                "notes": "Specialist in AI for healthcare.",
                "avatar": "/avatars/researcher1.jpg",
                "lastVisit": "15/05/2023",
                "nextProject": "Genome AI",
                "comm_email": True,
                "comm_sms": False,
                "comm_push": True,
                "preferred_language": "en",
                "timezone": "UTC",
                "emergency_contact_name": "Jean Dupont",
                "emergency_contact_relation": "Husband",
                "emergency_contact_phone": "+212 612345682"
            }
            result = db.researchers.insert_one(researcher)
            print(f"Added test researcher with ID: {result.inserted_id}")
        else:
            print(f"Test researcher already exists with ID: {existing_researcher['_id']}")
        
        # Print out the IDs for reference
        print("\nTest User IDs:")
        doctor = db.doctors.find_one({"email": "dr.martin@example.com"})
        if doctor:
            print(f"Doctor ID: {doctor['_id']}")
        
        researcher = db.researchers.find_one({"email": "alice.dupont@example.com"})
        if researcher:
            print(f"Researcher ID: {researcher['_id']}")
        
    except Exception as e:
        print(f"Error: {e}")
    finally:
        client.close()
        print("Database connection closed")

if __name__ == "__main__":
    asyncio.run(add_test_data()) 