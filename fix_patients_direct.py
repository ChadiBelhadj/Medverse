import asyncio
from pymongo import MongoClient
from bson import ObjectId

async def fix_patients_direct():
    # Connect to MongoDB
    client = MongoClient("mongodb://localhost:27017/")
    db = client["medical_db"]  # Adjust if needed
    patients_collection = db["patients"]
    
    print("Starting patient database direct fix...")
    
    # Standard patient template
    standard_patient = {
        "name": "Default Name",
        "age": 30,
        "gender": "Unknown",
        "condition": "Unknown",
        "status": "Active",
        "phone": "0000000000",
        "email": "default@example.com",
        "notes": "",
        "assignedDoctor": "",
        "avatar": "/avatars/default.jpg",
        "lastVisit": "",
        "nextAppointment": "",
        "bloodSugar": None,
        "bloodPressure": None,
        "enzymesHépatiques": None,
        "bilirubine": None
    }
    
    # 1. Delete all patients (optional - comment out if you don't want to delete)
    # result = patients_collection.delete_many({})
    # print(f"Deleted {result.deleted_count} patients")
    
    # 2. List current patients
    patients = list(patients_collection.find())
    print(f"Current patients ({len(patients)}):")
    for p in patients:
        p_id = str(p.get("_id", "Unknown"))
        print(f"ID: {p_id}, Name: {p.get('name', 'Unknown')}, Age: {p.get('age', 'Missing')}")
        
    # 3. Directly update all patients with proper fields
    for patient in patients:
        patient_id = patient["_id"]
        
        # Print current patient data 
        print(f"\nPatient {patient_id} before update:")
        for key, value in patient.items():
            print(f"  {key}: {value}")
        
        # Apply the standard template, preserving existing values
        update_data = {}
        for key, default_value in standard_patient.items():
            if key not in patient or patient[key] is None or isinstance(patient[key], str) and not patient[key]:
                update_data[key] = default_value
        
        # Update if needed
        if update_data:
            print(f"Updating patient {patient_id} with fields: {', '.join(update_data.keys())}")
            result = patients_collection.update_one(
                {"_id": patient_id},
                {"$set": update_data}
            )
            print(f"Update result: modified={result.modified_count}")
        else:
            print(f"No updates needed for patient {patient_id}")
    
    # 4. Verify the fix
    print("\nVerifying patients after fix:")
    fixed_patients = list(patients_collection.find())
    all_good = True
    for p in fixed_patients:
        p_id = str(p.get("_id", "Unknown"))
        has_issues = False
        issues = []
        
        for field in standard_patient.keys():
            if field not in p:
                has_issues = True
                issues.append(f"Missing {field}")
        
        if has_issues:
            all_good = False
            print(f"Patient {p_id} still has issues: {', '.join(issues)}")
        else:
            print(f"Patient {p_id} looks good")
    
    if all_good:
        print("\nAll patients fixed successfully!")
    else:
        print("\nSome patients still have issues.")
    
    # Close connection
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_patients_direct()) 