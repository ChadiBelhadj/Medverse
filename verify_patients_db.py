import asyncio
from pymongo import MongoClient
import json

async def verify_patients_db():
    try:
        print("Connecting to MongoDB...")
        client = MongoClient("mongodb://localhost:27017/")
        db_names = client.list_database_names()
        print(f"Available databases: {db_names}")
        
        db = client["medical_db"]  # Adjust if needed
        collection_names = db.list_collection_names()
        print(f"Collections in medical_db: {collection_names}")
        
        if "patients" not in collection_names:
            print("ERROR: patients collection not found!")
            return
        
        # Check patients collection
        patients = list(db.patients.find())
        print(f"Found {len(patients)} patients")
        
        # Print each patient with pretty formatting
        for i, patient in enumerate(patients):
            print(f"\nPatient #{i+1}:")
            # Convert ObjectId to string for JSON serialization
            patient["_id"] = str(patient["_id"])
            # Print formatted JSON
            print(json.dumps(patient, indent=2, ensure_ascii=False))
        
        print("\nDatabase verification completed successfully")
        
    except Exception as e:
        print(f"ERROR: {str(e)}")
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(verify_patients_db()) 