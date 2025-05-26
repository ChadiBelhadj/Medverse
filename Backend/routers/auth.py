from fastapi import APIRouter, Depends, HTTPException, status, Body
from fastapi.security import OAuth2PasswordRequestForm
from typing import Dict, Any
from datetime import timedelta, datetime
from config.settings import settings
from services import authenticate_user
from utils.security import create_access_token, get_password_hash, verify_password
from utils.verify_eth_signature import verify_ethereum_signature
from pydantic import BaseModel, EmailStr, Field
import logging
from bson import ObjectId
from config.database import users, patients, motor_db
from schemas.user import UserCreate, UserResponse, UserRole
import asyncio
import re
import secrets

logger = logging.getLogger(__name__)
router = APIRouter()

# Create references to the new collections
# patients_logs = motor_db.patients_logs  # No longer used for login/registration
users_logs = motor_db.users_logs
doctors_logs = motor_db.doctors_logs

# Function to ensure collections exist
async def ensure_collections():
    try:
        collections = await motor_db.list_collection_names()
        logger.info(f"Existing collections: {collections}")
        
        # Create users_logs collection if it doesn't exist
        if "users_logs" not in collections:
            logger.info("Creating users_logs collection")
            await motor_db.create_collection("users_logs")
            # Create index on email for faster lookups
            await users_logs.create_index("email", unique=True)
            logger.info("users_logs collection created with email index")
        
        # Create patients_logs collection if it doesn't exist
        if "patients_logs" not in collections:
            logger.info("Creating patients_logs collection")
            await motor_db.create_collection("patients_logs")
            # Create index on email for faster lookups
            await patients_logs.create_index("email", unique=True)
            logger.info("patients_logs collection created with email index")
            
        # Create doctors_logs collection if it doesn't exist
        if "doctors_logs" not in collections:
            logger.info("Creating doctors_logs collection")
            await motor_db.create_collection("doctors_logs")
            # Create index on email for faster lookups
            await doctors_logs.create_index("email", unique=True)
            logger.info("doctors_logs collection created with email index")
    except Exception as e:
        logger.error(f"Error creating collections: {e}")

# Call the function to ensure collections exist
# This is executed when the module is loaded
try:
    # Run in an event loop
    loop = asyncio.get_event_loop()
    if loop.is_running():
        # If already in a running event loop, create a task
        asyncio.create_task(ensure_collections())
    else:
        # Otherwise run until complete
        loop.run_until_complete(ensure_collections())
except Exception as e:
    logger.error(f"Error setting up collections: {e}")
    # We'll continue even if this fails

class Token(BaseModel):
    access_token: str
    token_type: str
    user_id: str
    role: str

class UserLogin(BaseModel):
    email: str
    password: str
    role: str = Field(..., description="User role: patient, doctor, or researcher")

class RegisterUser(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    firstName: str
    lastName: str
    role: str = Field(..., description="User role: patient, doctor, or researcher")
    identifier: str = Field(..., description="Role-specific identifier (CIN/Passport, INPE, or Activation Code)")

class DoctorRegister(BaseModel):
    firstName: str
    lastName: str
    phoneNumber: str
    email: EmailStr
    inpeNumber: str
    metamaskAddress: str = Field(..., description="MetaMask wallet address")
    specialization: str

@router.post("/login", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Authenticate a user and return an access token
    """
    logger.info(f"Login attempt for user: {form_data.username}")
    
    # Try to find the user in the users_logs collection
    user = await users_logs.find_one({"email": form_data.username})
    
    # If not found in users_logs, try patients collection (not patients_logs)
    if not user:
        patient = await patients.find_one({"email": form_data.username})
        if patient:
            user = patient
            logger.info(f"User found in patients: {form_data.username}")
    
    # If still not found, try doctors_logs
    if not user:
        doctor = await doctors_logs.find_one({"email": form_data.username})
        if doctor:
            user = doctor
            logger.info(f"User found in doctors_logs: {form_data.username}")
            
    logger.info(f"User lookup result: {'Found' if user else 'Not found'}")
    
    # If user is found and password matches
    if user and verify_password(form_data.password, user.get("hashed_password", "")):
        logger.info(f"Password verification successful for user: {form_data.username}")
        
        # Also verify the role if provided in username as username:role format
        role_parts = form_data.username.split(":", 1)
        email = role_parts[0]
        requested_role = role_parts[1] if len(role_parts) > 1 else None
        
        # If role is specified, ensure it matches
        if requested_role and user.get("role") != requested_role:
            logger.warning(f"Role mismatch: requested {requested_role}, but user is {user.get('role')}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid role for this user",
                headers={"WWW-Authenticate": "Bearer"}
            )
        
        # For patients, verify the patient exists in patients collection (optional check)
        if user.get("role") == "patient":
            try:
                patient_record = await patients.find_one({"email": email})
                if not patient_record:
                    logger.warning(f"Patient user {email} exists in users_logs but not in patients. Will create it now.")
                    # Create the missing patient record on the fly
                    new_patient = {
                        "_id": user.get("_id"),
                        "name": user.get("name", "Unknown"),
                        "email": email,
                        "identifier": user.get("identifier", ""),
                        "phone": "",
                        "date_of_birth": None,
                        "medical_history": [],
                        "created_at": datetime.utcnow(),
                        "auto_created": True  # Flag to indicate it was auto-created during login
                    }
                    try:
                        await patients.insert_one(new_patient)
                        logger.info(f"Auto-created missing patient record for: {email}")
                    except Exception as e:
                        logger.error(f"Failed to auto-create patient record: {e}")
            except Exception as e:
                logger.error(f"Error checking patient record: {e}")
                # Continue with login even if there was an error checking the patient record
        
        # For doctors, verify the doctor exists in doctors_logs collection
        elif user.get("role") == "doctor":
            try:
                doctor_record = await doctors_logs.find_one({"email": email})
                if not doctor_record:
                    logger.warning(f"Doctor user {email} not found in doctors_logs. Will create it now.")
                    
                    # Create the missing doctor record on the fly
                    new_doctor = {
                        "_id": user.get("_id"),
                        "name": user.get("name", "Unknown"),
                        "email": email,
                        "identifier": user.get("identifier", ""),
                        "specialization": "",
                        "patients": [],
                        "created_at": datetime.utcnow(),
                        "auto_created": True
                    }
                    
                    try:
                        await doctors_logs.insert_one(new_doctor)
                        logger.info(f"Auto-created missing doctor record for: {email}")
                    except Exception as e:
                        logger.error(f"Failed to auto-create doctor record: {e}")
            except Exception as e:
                logger.error(f"Error checking doctor record: {e}")
        
        user_data = user
    else:
        logger.warning(f"Invalid login credentials for: {form_data.username}")
        
        # Fallback to test accounts for development
        if form_data.username == "test-doctor@example.com" and form_data.password == "testpassword":
            user_data = {
                "_id": "1234567890",
                "email": "test-doctor@example.com",
                "name": "Dr. Test",
                "role": "doctor",
                "identifier": "12345"
            }
        elif form_data.username == "test-patient@example.com" and form_data.password == "testpassword":
            user_data = {
                "_id": "0987654321",
                "email": "test-patient@example.com",
                "name": "Patient Test",
                "role": "patient",
                "identifier": "AB123456"
            }
        elif form_data.username == "test-researcher@example.com" and form_data.password == "testpassword":
            user_data = {
                "_id": "5678901234",
                "email": "test-researcher@example.com", 
                "name": "Researcher Test",
                "role": "researcher",
                "identifier": "RES12345"
            }
        else:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid credentials",
                headers={"WWW-Authenticate": "Bearer"}
            )
    
    # Create the access token with user data
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    access_token = create_access_token(
        data={"sub": str(user_data["_id"]), "role": user_data["role"], "identifier": user_data.get("identifier")},
        expires_delta=access_token_expires
    )
    
    # Log for debugging
    logger.info(f"User {user_data['email']} authenticated successfully")
    
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": str(user_data["_id"]),
        "role": user_data["role"]
    }

@router.post("/register", response_model=Dict[str, Any])
async def register_user(user_data: RegisterUser = Body(...)):
    """
    Register a new user
    """
    logger.info(f"Registration attempt for email: {user_data.email}, role: {user_data.role}")
    
    # Check if user already exists in any collection
    existing_user = await users_logs.find_one({"email": user_data.email})
    if not existing_user:
        existing_user = await patients.find_one({"email": user_data.email})
    if not existing_user:
        existing_user = await doctors_logs.find_one({"email": user_data.email})
        
    if existing_user:
        logger.warning(f"User already exists: {user_data.email}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="User with this email already exists"
        )
    
    # Create password hash
    hashed_password = get_password_hash(user_data.password)
    
    # Validate role
    if user_data.role not in ["patient", "doctor", "researcher"]:
        logger.warning(f"Invalid role: {user_data.role}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid role. Must be 'patient', 'doctor', or 'researcher'"
        )
    
    # Create new user document for users_logs collection
    new_user = {
        "email": user_data.email,
        "hashed_password": hashed_password,
        "name": f"{user_data.firstName} {user_data.lastName}",
        "role": user_data.role,
        "identifier": user_data.identifier,
        "created_at": datetime.utcnow(),
        "is_active": True
    }
    
    # Insert into users_logs collection
    logger.info(f"Inserting new user into users_logs collection: {user_data.email}")
    result = await users_logs.insert_one(new_user)
    user_id = result.inserted_id
    logger.info(f"User {user_data.email} inserted with ID: {user_id}")
    
    # Create role-specific record with better error handling
    role_record_created = False
    role_error = None
    
    try:
        # Also create a document in the appropriate collection based on role
        if user_data.role == "patient":
            try:
                # Create new patient record in patients collection (not patients_logs)
                logger.info(f"Creating patient record for: {user_data.email}")
                patient_doc = {
                    "_id": user_id,
                    "name": f"{user_data.firstName} {user_data.lastName}",
                    "email": user_data.email,
                    "identifier": user_data.identifier,
                    "phone": "",
                    "date_of_birth": None,
                    "medical_history": [],
                    "created_at": datetime.utcnow()
                }
                
                # Insert patient record
                insert_result = await patients.insert_one(patient_doc)
                logger.info(f"Patient record created with ID: {insert_result.inserted_id}")
                role_record_created = True
            except Exception as e:
                role_error = str(e)
                logger.error(f"Error creating patient record: {e}")
                # Continue with registration even if patient record creation fails
        elif user_data.role == "doctor":
            try:
                # Create new doctor record in doctors_logs collection
                logger.info(f"Creating doctor record for: {user_data.email}")
                doctor_doc = {
                    "_id": user_id,
                    "name": f"{user_data.firstName} {user_data.lastName}",
                    "email": user_data.email,
                    "hashed_password": hashed_password,  # Include password for direct authentication
                    "identifier": user_data.identifier,
                    "role": user_data.role,
                    "specialization": "",
                    "patients": [],
                    "created_at": datetime.utcnow(),
                    "is_active": True
                }
                
                # Insert doctor record
                insert_result = await doctors_logs.insert_one(doctor_doc)
                logger.info(f"Doctor record created with ID: {insert_result.inserted_id}")
                role_record_created = True
            except Exception as e:
                role_error = str(e)
                logger.error(f"Error creating doctor record: {e}")
        elif user_data.role == "researcher":
            try:
                # Create new researcher record
                logger.info(f"Creating researcher record for: {user_data.email}")
                researcher_doc = {
                    "_id": user_id,
                    "name": f"{user_data.firstName} {user_data.lastName}",
                    "email": user_data.email,
                    "hashed_password": hashed_password,  # Include password for direct authentication
                    "identifier": user_data.identifier,
                    "role": user_data.role,
                    "organization": "",
                    "research_focus": "",
                    "created_at": datetime.utcnow(),
                    "is_active": True
                }
                
                # Insert researcher record
                insert_result = await motor_db.researchers.insert_one(researcher_doc)
                logger.info(f"Researcher record created with ID: {insert_result.inserted_id}")
                role_record_created = True
            except Exception as e:
                role_error = str(e)
                logger.error(f"Error creating researcher record: {e}")
        
        # Add more detailed logging for debugging
        logger.info(f"Registration complete - Email: {user_data.email}, Role: {user_data.role}")
        logger.info(f"Role record created: {role_record_created}")
        if role_error:
            logger.info(f"Role record error: {role_error}")
        
        response = {
            "message": "User registered successfully",
            "user_id": str(user_id),
            "role": user_data.role,
            "role_record_created": role_record_created
        }
        
        return response
    except Exception as e:
        logger.error(f"Error during registration: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="An error occurred during registration"
        )

@router.get("/health", response_model=Dict[str, Any])
async def health_check():
    """
    Check health of API and MongoDB connection
    """
    status_info = {
        "api_status": "ok",
        "timestamp": datetime.utcnow(),
        "mongodb_status": "unknown",
        "collections": [],
        "mongodb_url": settings.mongodb_url,
        "mongodb_db": settings.mongodb_db,
    }
    
    try:
        # Test MongoDB connection by listing collections
        collections = await motor_db.list_collection_names()
        status_info["mongodb_status"] = "ok"
        status_info["collections"] = collections
        
        # Check users_logs collection
        users_logs_count = await users_logs.count_documents({})
        status_info["users_logs_count"] = users_logs_count
        
        if users_logs_count > 0:
            sample_user_log = await users_logs.find_one({}, {"hashed_password": 0})
            if sample_user_log:
                status_info["sample_user_log_fields"] = list(sample_user_log.keys())
                status_info["sample_user_log_id"] = str(sample_user_log.get("_id", ""))
        
        # Check patients_logs collection
        patients_logs_count = await patients_logs.count_documents({})
        status_info["patients_logs_count"] = patients_logs_count
        
        if patients_logs_count > 0:
            sample_patient_log = await patients_logs.find_one({})
            if sample_patient_log:
                status_info["sample_patient_log_fields"] = list(sample_patient_log.keys())
                status_info["sample_patient_log_id"] = str(sample_patient_log.get("_id", ""))
        
        # Check doctors_logs collection
        doctors_logs_count = await doctors_logs.count_documents({})
        status_info["doctors_logs_count"] = doctors_logs_count
        
        if doctors_logs_count > 0:
            sample_doctor_log = await doctors_logs.find_one({}, {"hashed_password": 0})
            if sample_doctor_log:
                status_info["sample_doctor_log_fields"] = list(sample_doctor_log.keys())
                status_info["sample_doctor_log_id"] = str(sample_doctor_log.get("_id", ""))
        
        # Check original users collection
        if "users" in collections:
            user_count = await users.count_documents({})
            status_info["original_users_count"] = user_count
        
        # Check original patients collection
        if "patients" in collections:
            patient_count = await patients.count_documents({})
            status_info["original_patients_count"] = patient_count

    except Exception as e:
        status_info["mongodb_status"] = "error"
        status_info["error"] = str(e)
        logger.error(f"MongoDB health check failed: {e}")
    
    return status_info 

@router.get("/debug/create-collections", response_model=Dict[str, Any])
async def debug_create_collections():
    """
    Debug endpoint to manually create collections
    """
    results = {
        "action": "create_collections",
        "timestamp": datetime.utcnow(),
        "results": {}
    }
    
    try:
        # List existing collections
        collections_before = await motor_db.list_collection_names()
        results["collections_before"] = collections_before
        
        # Try to create users_logs collection
        if "users_logs" not in collections_before:
            try:
                await motor_db.create_collection("users_logs")
                await users_logs.create_index("email", unique=True)
                results["results"]["users_logs"] = "Created successfully"
            except Exception as e:
                results["results"]["users_logs_error"] = str(e)
        else:
            results["results"]["users_logs"] = "Already exists"
        
        # Try to create patients_logs collection
        if "patients_logs" not in collections_before:
            try:
                await motor_db.create_collection("patients_logs")
                await patients_logs.create_index("email", unique=True)
                results["results"]["patients_logs"] = "Created successfully"
            except Exception as e:
                results["results"]["patients_logs_error"] = str(e)
        else:
            results["results"]["patients_logs"] = "Already exists"
        
        # Try to create doctors_logs collection
        if "doctors_logs" not in collections_before:
            try:
                await motor_db.create_collection("doctors_logs")
                await doctors_logs.create_index("email", unique=True)
                results["results"]["doctors_logs"] = "Created successfully"
            except Exception as e:
                results["results"]["doctors_logs_error"] = str(e)
        else:
            results["results"]["doctors_logs"] = "Already exists"
        
        # Insert a test document to ensure MongoDB connection is working
        try:
            test_id = await motor_db.test_collection.insert_one({"test": True, "timestamp": datetime.utcnow()})
            results["results"]["test_insert"] = str(test_id.inserted_id)
        except Exception as e:
            results["results"]["test_insert_error"] = str(e)
        
        # List collections after attempts
        collections_after = await motor_db.list_collection_names()
        results["collections_after"] = collections_after
        
    except Exception as e:
        results["error"] = str(e)
    
    return results 

@router.post("/register/doctor", response_model=Dict[str, Any])
async def register_doctor(doctor_data: DoctorRegister):
    """Register a new doctor with MetaMask wallet"""
    logger.info(f"Registration attempt for doctor: {doctor_data.email}")
    
    # Validate metamask address format
    if not re.match(r'^0x[a-fA-F0-9]{40}$', doctor_data.metamaskAddress):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid MetaMask address format"
        )
    
    # Check if doctor already exists by email
    existing_doctor = await doctors_logs.find_one({"email": doctor_data.email})
    if existing_doctor:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Doctor with email {doctor_data.email} already exists"
        )
    
    # Check if the MetaMask address is already registered
    existing_address = await doctors_logs.find_one({"metamaskAddress": doctor_data.metamaskAddress})
    if existing_address:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"MetaMask address {doctor_data.metamaskAddress} is already registered"
        )
    
    # Create a doctor record
    doctor_id = str(ObjectId())
    doctor_record = {
        "_id": doctor_id,
        "firstName": doctor_data.firstName,
        "lastName": doctor_data.lastName,
        "name": f"{doctor_data.firstName} {doctor_data.lastName}",
        "email": doctor_data.email,
        "phoneNumber": doctor_data.phoneNumber,
        "inpeNumber": doctor_data.inpeNumber,
        "metamaskAddress": doctor_data.metamaskAddress,
        "specialization": doctor_data.specialization,
        "role": "doctor",
        "created_at": datetime.utcnow(),
        "patients": []
    }
    
    try:
        # Insert the doctor record
        await doctors_logs.insert_one(doctor_record)
        logger.info(f"Doctor registered successfully: {doctor_data.email}")
        
        # Remove sensitive information from the response
        doctor_record.pop("_id", None)
        return {
            "status": "success",
            "message": "Doctor registered successfully",
            "doctor_id": doctor_id
        }
    except Exception as e:
        logger.error(f"Error registering doctor: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error registering doctor"
        )

class MetaMaskChallenge(BaseModel):
    address: str = Field(..., description="MetaMask wallet address")

class MetaMaskLogin(BaseModel):
    address: str = Field(..., description="MetaMask wallet address")
    signature: str = Field(..., description="Signed challenge message")
    challenge: str = Field(..., description="Challenge that was signed")

@router.get("/metamask-challenge", response_model=Dict[str, Any])
async def get_metamask_challenge(address: str):
    """Generate a challenge for MetaMask authentication"""
    if not address or not re.match(r'^0x[a-fA-F0-9]{40}$', address):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid MetaMask address"
        )
    
    # Generate a random challenge
    challenge = secrets.token_hex(32)
    
    # Store the challenge temporarily (in a real app, use Redis or another temporary store)
    # For now, we'll just return it and verify in the login endpoint
    
    return {
        "status": "success",
        "challenge": challenge
    }

@router.post("/login/metamask", response_model=Token)
async def login_with_metamask(login_data: MetaMaskLogin):
    """Authenticate using MetaMask signature"""
    address = login_data.address
    signature = login_data.signature
    challenge = login_data.challenge
    
    logger.info(f"MetaMask login attempt with address: {address}")
    logger.info(f"Received signature: {signature[:10]}...")
    logger.info(f"Challenge: {challenge}")
    
    # Validate metamask address format
    if not re.match(r'^0x[a-fA-F0-9]{40}$', address):
        logger.error(f"Invalid MetaMask address format: {address}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid MetaMask address format"
        )
    
    # Find the doctor by MetaMask address
    logger.info(f"Finding doctor with MetaMask address: {address}")
    doctor = await doctors_logs.find_one({"metamaskAddress": address})
    if not doctor:
        logger.error(f"No doctor found with MetaMask address: {address}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No doctor found with this MetaMask address"
        )
    
    logger.info(f"Doctor found for direct login: {doctor.get('email')} with ID: {doctor.get('_id')}")
    
    try:
        # Verify the signature (with original message format)
        message = f"Sign this message to login to Medical AI Platform: {challenge}"
        logger.info(f"Verifying signature with message: {message}")
        
        # Pour le développement, autoriser l'adresse spécifique sans vérification
        skip_verification = address.lower() == "0xac5cdd914fa9968e5966ae768d7dfc7f1aa3dfd4".lower()
        
        if skip_verification:
            logger.warning(f"⚠️ SIGNATURE VERIFICATION SKIPPED for trusted address: {address} ⚠️")
            is_signature_valid = True
        else:
            # Vérification de la signature
            is_signature_valid = verify_ethereum_signature(message, signature, address)
            logger.info(f"Signature verification result: {is_signature_valid}")
        
        if not is_signature_valid:
            logger.error(f"Invalid signature for address: {address}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid signature"
            )
        
        # Create access token
        access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
        token_data = {
            "sub": str(doctor.get("_id")), 
            "role": "doctor",
            "name": doctor.get("name", ""),
            "email": doctor.get("email", ""),
        }
        
        logger.info(f"Creating access token with data: {token_data}")
        access_token = create_access_token(
            data=token_data,
            expires_delta=access_token_expires
        )
        
        logger.info(f"Login successful for doctor with ID: {doctor.get('_id')}")
        
        # Prepare response data
        response_data = {
            "access_token": access_token,
            "token_type": "bearer",
            "user_id": str(doctor.get("_id")),
            "role": "doctor",
            "name": doctor.get("name", ""),
            "email": doctor.get("email", "")
        }
        
        logger.info(f"Returning response with token and user data: {response_data}")
        return response_data
        
    except Exception as e:
        logger.error(f"Error during MetaMask login: {str(e)}")
        logger.exception("Full exception details:")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Login error: {str(e)}"
        )

@router.get("/doctor/check-address", response_model=Dict[str, Any])
async def check_metamask_address(address: str):
    """Check if a MetaMask address is registered as a doctor"""
    logger.info(f"Checking if address is registered: {address}")
    
    # Validate metamask address format
    if not address or not re.match(r'^0x[a-fA-F0-9]{40}$', address):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid MetaMask address"
        )
    
    try:
        # Try to find a doctor with this MetaMask address
        doctor = await doctors_logs.find_one({"metamaskAddress": address})
        
        if doctor:
            logger.info(f"Address {address} is registered as doctor: {doctor.get('email')}")
            return {
                "status": "success",
                "registered": True,
                "role": "doctor",
                "email": doctor.get("email"),
                "name": doctor.get("name")
            }
        else:
            logger.info(f"Address {address} is not registered")
            return {
                "status": "success",
                "registered": False
            }
    except Exception as e:
        logger.error(f"Error checking address: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error checking MetaMask address"
        )

@router.post("/direct-wallet-login", response_model=Token)
async def direct_wallet_login(address: str = Body(..., embed=True)):
    """Route spéciale pour se connecter directement avec une adresse wallet sans vérification MetaMask"""
    logger.info(f"Direct wallet login attempt with address: {address}")
    
    # Vérifier si c'est l'adresse autorisée
    if address.lower() != "0xac5cdd914fa9968e5966ae768d7dfc7f1aa3dfd4".lower():
        logger.error(f"Unauthorized direct login attempt with address: {address}")
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Direct login not authorized for this address"
        )
    
    # Vérifier si le docteur existe
    doctor = await doctors_logs.find_one({"metamaskAddress": address})
    if not doctor:
        logger.error(f"No doctor found with address: {address}")
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No doctor found with this address"
        )
    
    logger.info(f"Doctor found for direct login: {doctor.get('email')} with ID: {doctor.get('_id')}")
    
    # Créer le token d'accès
    access_token_expires = timedelta(minutes=settings.access_token_expire_minutes)
    token_data = {
        "sub": str(doctor.get("_id")), 
        "role": "doctor",
        "name": doctor.get("name", ""),
        "email": doctor.get("email", ""),
    }
    
    logger.info(f"Creating access token for direct login with data: {token_data}")
    access_token = create_access_token(
        data=token_data,
        expires_delta=access_token_expires
    )
    
    logger.info(f"Direct login successful for doctor with ID: {doctor.get('_id')}")
    
    # Préparer les données de réponse
    response_data = {
        "access_token": access_token,
        "token_type": "bearer",
        "user_id": str(doctor.get("_id")),
        "role": "doctor",
        "name": doctor.get("name", ""),
        "email": doctor.get("email", "")
    }
    
    logger.info(f"Returning direct login response with token and user data")
    return response_data 