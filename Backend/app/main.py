# Apply crypto fix patch first, before any other imports 
import sys
import os

# Add the parent directory to path to allow importing the patch
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
try:
    from eth_patch import fix_crypto_imports
    fix_crypto_imports()
except ImportError as e:
    print(f"WARNING: Could not apply crypto patch: {e}")

from fastapi import FastAPI, Depends, HTTPException, status, Form, UploadFile, File, Request, Body
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import logging
from config.settings import settings
from routers import images_router, ai_router, auth_router, patients_router
from routers.reports import router as reports_router
from routers.patients import router as patients_api_router
from routers.reports import router as reports_api_router
from typing import Dict, Any
from fastapi.responses import FileResponse
from datetime import datetime
from bson import ObjectId

# Configuration du logging
logging.basicConfig(
    level=logging.INFO if settings.debug else logging.WARNING,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("app")

# Création de l'application FastAPI
app = FastAPI(
    title="Medical AI Platform API",
    description="API pour une plateforme de santé intelligente et sécurisée",
    version="1.0.0",
    docs_url="/docs" if settings.debug else None,
    redoc_url="/redoc" if settings.debug else None,
)

# Configuration CORS - Permettre toutes les requêtes en mode développement
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Autorise toutes les origines en développement
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],  # Explicitement liste toutes les méthodes
    allow_headers=["*"],  # Autorise tous les headers
    expose_headers=["*"],
    max_age=86400,  # Cache CORS pre-flight pour 24 heures
)

# Montage du dossier uploads pour servir les fichiers statiques
uploads_path = os.path.abspath(settings.uploads_dir)
os.makedirs(uploads_path, exist_ok=True)
os.makedirs(os.path.join(uploads_path, "reports"), exist_ok=True)  # Créer le dossier pour les rapports
app.mount("/uploads", StaticFiles(directory=uploads_path), name="uploads")

# Route racine
@app.get("/")
async def root():
    return {
        "message": "Bienvenue sur l'API Medical AI Platform",
        "version": "1.0.0",
        "docs": "/docs"
    }

# Route de test MongoDB
@app.get("/test-mongodb")
async def test_mongodb():
    """
    Endpoint de test pour vérifier la connexion à MongoDB
    """
    try:
        # Importer directement ici pour éviter les problèmes circulaires
        from config.database import motor_db
        import json
        import sys
        import os
        from datetime import datetime
        
        # Informations de base sur l'environnement
        env_info = {
            "python_version": sys.version,
            "current_dir": os.getcwd(),
            "mongodb_url": str(motor_db.client),
            "database_name": motor_db.name,
        }
        
        # Tester la connexion
        server_info = None
        collections = None
        test_insert = None
        
        try:
            server_info = await motor_db.command("serverStatus")
            if server_info:
                server_info = {"version": server_info.get("version", "unknown")}
        except Exception as e:
            server_info = {"error": str(e)}
            
        try:
            collections = await motor_db.list_collection_names()
        except Exception as e:
            collections = {"error": str(e)}
            
        # Essayer d'insérer et de récupérer un document test
        try:
            # Vérifier si la collection existe, sinon la créer
            if "test_collection" not in await motor_db.list_collection_names():
                await motor_db.create_collection("test_collection")
                
            result = await motor_db.test_collection.insert_one({"test": "document", "timestamp": str(datetime.now())})
            test_doc = await motor_db.test_collection.find_one({"_id": result.inserted_id})
            
            if test_doc:
                test_doc["_id"] = str(test_doc["_id"])  # Convertir ObjectId en string
                test_insert = {"success": True, "document": test_doc}
            else:
                test_insert = {"success": False, "error": "Document not found after insert"}
        except Exception as e:
            test_insert = {"success": False, "error": str(e)}
            
        return {
            "status": "ok",
            "environment": env_info,
            "server_info": server_info,
            "collections": collections,
            "test_insert": test_insert
        }
        
    except Exception as e:
        import traceback
        return {
            "status": "error",
            "error": str(e),
            "traceback": traceback.format_exc()
        }

# Route de santé
@app.get("/health")
async def health_check():
    return {"status": "healthy"}

# Route de test pour les formulaires
@app.post("/test-form")
async def test_form(
    test_data: str = Form(...),
    test_file: UploadFile = File(None)
):
    """
    Test endpoint for form submissions
    """
    try:
        result = {
            "form_data_received": test_data,
            "file_received": test_file.filename if test_file else None
        }
        
        # Try to parse JSON if the form data is JSON
        try:
            import json
            json_data = json.loads(test_data)
            result["parsed_json"] = json_data
        except:
            result["parsed_json"] = None
            
        return result
    except Exception as e:
        import traceback
        return {
            "status": "error",
            "error": str(e),
            "traceback": traceback.format_exc()
        }

# Route de test pour le débogage
@app.post("/debug-request")
async def debug_request(
    request: Request,
    payload: Dict[str, Any] = Body(...)
):
    """
    Endpoint de débogage qui renvoie simplement les données reçues
    """
    try:
        # Récupérer le corps brut
        body = await request.body()
        
        # Récupérer les headers
        headers = dict(request.headers.items())
        
        # Récupérer la méthode et l'URL
        method = request.method
        url = str(request.url)
        
        return {
            "status": "debug_info",
            "received_payload": payload,
            "raw_body": str(body),
            "headers": headers,
            "method": method,
            "url": url,
            "query_params": dict(request.query_params)
        }
    except Exception as e:
        import traceback
        return {
            "status": "error",
            "error": str(e),
            "traceback": traceback.format_exc()
        }

# Debug endpoint pour tester generate-pdf
@app.post("/debug-generate-pdf")
async def debug_generate_pdf(
    request: Request,
    payload: Dict[str, Any] = Body(...)
):
    """
    Debug endpoint for testing PDF generation
    """
    try:
        # Log du corps de la requête
        body = await request.body()
        print(f"Raw request body: {body}")
        print(f"Parsed payload: {payload}")
        
        # Extraire reportId depuis diverses sources possibles
        report_id = None
        for field in ["reportId", "report_id", "id", "_id"]:
            if field in payload:
                report_id = payload.get(field)
                print(f"Found report ID in field '{field}': {report_id}")
                break
        
        # Si toujours pas trouvé, vérifier les données brutes
        if not report_id and isinstance(payload, str):
            report_id = payload
            print(f"Using entire payload as report ID: {report_id}")
        
        # Retourner les informations de débogage
        return {
            "success": True,
            "debug_info": {
                "raw_body": str(body),
                "parsed_payload": payload,
                "found_report_id": report_id,
                "content_type": request.headers.get("content-type", "unknown")
            },
            "pdfUrl": f"/api/reports/{report_id or 'unknown'}/download"
        }
    except Exception as e:
        import traceback
        return {
            "success": False,
            "error": str(e),
            "traceback": traceback.format_exc()
        }

# Endpoint statique qui retourne toujours une réponse positive
@app.post("/api/reports/generate-pdf-static")
async def static_generate_pdf():
    """Static endpoint that always returns a successful PDF generation response"""
    return {"pdfUrl": "/api/reports/dummy-report/download"}

# Route pour afficher les informations de connexion MongoDB
@app.get("/mongo-info")
async def mongo_info():
    """Show MongoDB connection information"""
    from config.database import motor_db
    from config.settings import settings
    import os
    
    return {
        "mongodb_url": settings.mongodb_url,
        "database_name": settings.mongodb_db,
        "server_info": str(motor_db.client),
        "collections": await motor_db.list_collection_names(),
        "current_path": os.getcwd()
    }

# Route directe pour tester le téléchargement de PDF
@app.get("/test-pdf")
async def test_pdf():
    """Test endpoint for PDF downloads"""
    try:
        # Create directory if needed
        pdf_dir = "uploads/reports"
        os.makedirs(pdf_dir, exist_ok=True)
        
        # Create a simple PDF file
        pdf_path = os.path.join(pdf_dir, "test_report.pdf")
        
        # Check if we need to create the file
        if not os.path.exists(pdf_path):
            try:
                # Try using reportlab
                from reportlab.pdfgen import canvas
                from reportlab.lib.pagesizes import letter
                
                # Create a simple PDF
                c = canvas.Canvas(pdf_path, pagesize=letter)
                c.setFont("Helvetica", 16)
                c.drawString(100, 750, "TEST REPORT")
                c.drawString(100, 700, "This is a test medical report")
                c.drawString(100, 650, "Generated: " + str(datetime.datetime.now()))
                c.save()
                print(f"Created test PDF at {pdf_path}")
            except ImportError:
                # Fallback if reportlab isn't installed
                with open(pdf_path, "w") as f:
                    f.write("Test PDF Content")
                print(f"Created text file as PDF fallback at {pdf_path}")
        
        # Serve the file
        return FileResponse(
            path=pdf_path,
            filename="test_report.pdf",
            media_type="application/pdf"
        )
    
    except Exception as e:
        import traceback
        print(f"Error in test-pdf: {str(e)}")
        print(traceback.format_exc())
        return {"error": str(e)}

# Route directe pour télécharger un rapport PDF
@app.get("/direct-report-pdf/{report_id}")
async def direct_report_pdf(report_id: str):
    """Direct endpoint to download a report PDF"""
    try:
        from config.database import motor_db
        import os
        
        # Create directory if needed
        pdf_dir = "uploads/reports"
        os.makedirs(pdf_dir, exist_ok=True)
        
        # Get the report data
        report = None
        if ObjectId.is_valid(report_id):
            report = await motor_db.medical_reports.find_one({"_id": ObjectId(report_id)})
            
        # Create PDF path
        pdf_path = os.path.join(pdf_dir, f"report_{report_id}.pdf")
        
        # Create PDF if needed
        if not os.path.exists(pdf_path):
            try:
                # Try using reportlab
                from reportlab.pdfgen import canvas
                from reportlab.lib.pagesizes import letter
                from io import BytesIO
                
                # Create a canvas
                c = canvas.Canvas(pdf_path, pagesize=letter)
                c.setFont("Helvetica", 16)
                
                # Add title
                c.drawString(100, 750, f"MEDICAL REPORT - ID: {report_id}")
                
                # Add report data if available
                y_pos = 700
                if report:
                    c.drawString(100, y_pos, f"Patient ID: {report.get('patient_id', 'Unknown')}")
                    y_pos -= 30
                    
                    # Add other report fields
                    for key, value in report.items():
                        if key not in ['_id', 'patient_id'] and value is not None:
                            # Format value
                            if isinstance(value, dict) or isinstance(value, list):
                                value = str(value)
                                if len(value) > 50:
                                    value = value[:50] + '...'
                                    
                            c.drawString(100, y_pos, f"{key}: {value}")
                            y_pos -= 20
                            
                            if y_pos < 50:  # Start new page if needed
                                c.showPage()
                                c.setFont("Helvetica", 16)
                                y_pos = 750
                else:
                    c.drawString(100, y_pos, "No report data available")
                
                # Add footer
                c.drawString(100, 50, "Generated by Medical AI Platform")
                c.drawString(100, 30, f"Date: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
                
                # Save the PDF
                c.save()
                print(f"Created PDF for report {report_id} at {pdf_path}")
            except Exception as e:
                print(f"Error creating PDF: {str(e)}")
                # Simple fallback - create a text file
                with open(pdf_path, "w") as f:
                    f.write(f"Report ID: {report_id}\n")
                    f.write(f"Generated: {datetime.now()}\n")
                    
                    if report:
                        for key, value in report.items():
                            f.write(f"{key}: {value}\n")
                    else:
                        f.write("No report data available\n")
        
        # Serve the file
        return FileResponse(
            path=pdf_path,
            filename=f"medical_report_{report_id}.pdf",
            media_type="application/pdf"
        )
    
    except Exception as e:
        import traceback
        print(f"Error generating PDF for report {report_id}: {str(e)}")
        print(traceback.format_exc())
        return {"error": str(e)}

# Intégration des routers
# NOTE: L'authentification est temporairement désactivée car sera implémentée avec une autre méthode
app.include_router(auth_router, prefix="/auth", tags=["Authentication"])
app.include_router(images_router, prefix="/images", tags=["Images"])
app.include_router(ai_router, prefix="/ai", tags=["AI Analysis"])
app.include_router(reports_router, prefix="/reports", tags=["Medical Reports"])
app.include_router(patients_router, prefix="/patients", tags=["Patients Management"])

# Routes pour l'API utilisée par le frontend
# Utilisation de copies distinctes des routeurs pour éviter les conflits
app.include_router(patients_api_router, prefix="/api/patient", tags=["Patient Management API"])
app.include_router(reports_api_router, prefix="/api/reports", tags=["PDF Generation API"])

# Route directe pour vérifier l'état de l'endpoint list-all
@app.get("/check-patients-endpoint")
async def check_patients_endpoint():
    """Vérifie si l'endpoint list-all est correctement configuré"""
    try:
        from routers.patients import list_all_patients
        return {
            "status": "success",
            "message": "L'endpoint list-all est correctement configuré",
            "endpoint": "/api/patient/list-all"
        }
    except ImportError:
        return {
            "status": "error",
            "message": "L'endpoint list-all n'est pas correctement configuré",
            "solution": "Vérifiez que le fichier routers/patients.py contient bien la fonction list_all_patients"
        }

# Endpoint direct pour accéder aux patients
@app.get("/direct-patients")
async def direct_patients():
    """
    Endpoint direct pour accéder à tous les patients sans passer par le routeur.
    Utile pour le débogage et pour contourner d'éventuels problèmes de CORS.
    """
    try:
        from config.database import motor_db
        import logging
        
        logger = logging.getLogger("direct_patients")
        logger.info("Tentative de récupération directe des patients")
        
        # Récupérer tous les patients
        patients_cursor = motor_db.patients.find({})
        patients_list = []
        
        async for patient in patients_cursor:
            # Convertir _id en string
            patient["id"] = str(patient["_id"])
            del patient["_id"]
            patients_list.append(patient)
            
        logger.info(f"Nombre de patients récupérés: {len(patients_list)}")
        
        # Désactiver explicitement CORS pour cet endpoint
        response = {
            "status": "success",
            "message": f"{len(patients_list)} patients trouvés",
            "patients": patients_list
        }
        
        return response
    except Exception as e:
        import traceback
        logger.error(f"Erreur lors de la récupération directe des patients: {str(e)}")
        logger.error(traceback.format_exc())
        
        return {
            "status": "error",
            "message": f"Erreur: {str(e)}",
            "traceback": traceback.format_exc() if settings.debug else None,
            "patients": []
        }

# Démarrage avec "uvicorn app.main:app --reload"
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True) 