from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, patients, doctors, researchers, predictions
from routers.liver_dataset import router as liver_dataset_router
from routers.blockchain_records import router as blockchain_router
import logging

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
)

app = FastAPI(
    title="Medical AI Platform API",
    description="API for Medical AI Platform with patient, doctor, and researcher functionalities",
    version="1.0.0"
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, restrict this to your frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth.router)
app.include_router(patients.router)
app.include_router(doctors.router)
app.include_router(researchers.router)
app.include_router(predictions.router)
app.include_router(liver_dataset_router)  # Add the liver dataset router
app.include_router(blockchain_router)     # Add the blockchain router

@app.get("/")
async def root():
    return {"message": "Welcome to Medical AI Platform API"}

@app.get("/health")
async def health_check():
    return {"status": "healthy"} 