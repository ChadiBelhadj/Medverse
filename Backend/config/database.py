from pymongo import MongoClient
import motor.motor_asyncio
import logging
from .settings import settings
from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
import asyncio
import traceback
import sys

# Configuration du logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("database")

# Client MongoDB synchrone (pour les opérations de démarrage)
try:
    logger.info(f"Tentative de connexion à MongoDB: {settings.mongodb_url}")
    client = MongoClient(settings.mongodb_url)
    db = client[settings.mongodb_db]
    
    # Test de connexion
    server_info = client.server_info()
    logger.info(f"Connecté à MongoDB: {settings.mongodb_url}, base: {settings.mongodb_db}")
    logger.info(f"Version MongoDB: {server_info.get('version')}")
except Exception as e:
    logger.error(f"Erreur de connexion à MongoDB: {e}")
    logger.error(traceback.format_exc())
    # Ne pas lever d'exception pour permettre au serveur de démarrer même sans MongoDB
    print(f"MONGODB CONNECTION ERROR: {e}", file=sys.stderr)

# Client MongoDB asynchrone (pour les opérations dans FastAPI)
try:
    logger.info(f"Initialisation du client asynchrone MongoDB: {settings.mongodb_url}")
    motor_client = motor.motor_asyncio.AsyncIOMotorClient(settings.mongodb_url)
    motor_db = motor_client[settings.mongodb_db]
    logger.info(f"Client asynchrone MongoDB initialisé pour la base: {settings.mongodb_db}")
except Exception as e:
    logger.error(f"Erreur d'initialisation du client asynchrone MongoDB: {e}")
    logger.error(traceback.format_exc())
    print(f"MONGODB ASYNC CLIENT ERROR: {e}", file=sys.stderr)
    # Fallback to dummy client
    class DummyCollection:
        async def find_one(self, *args, **kwargs):
            return {"error": "MongoDB not available"}
        async def find(self, *args, **kwargs):
            class DummyCursor:
                def sort(self, *args, **kwargs):
                    return self
                def limit(self, *args, **kwargs):
                    return self
                def skip(self, *args, **kwargs):
                    return self
                async def to_list(self, *args, **kwargs):
                    return []
                def __aiter__(self):
                    return self
                async def __anext__(self):
                    raise StopAsyncIteration
            return DummyCursor()
        async def insert_one(self, *args, **kwargs):
            logger.error("DUMMY CLIENT: insert_one called but MongoDB not available")
            class DummyResult:
                @property
                def inserted_id(self):
                    return "dummy_id"
            return DummyResult()
        async def update_one(self, *args, **kwargs):
            logger.error("DUMMY CLIENT: update_one called but MongoDB not available")
            return None
        async def delete_one(self, *args, **kwargs):
            logger.error("DUMMY CLIENT: delete_one called but MongoDB not available")
            return None
        
    class DummyDB:
        def __init__(self):
            self.name = "dummy_db"
            self.client = DummyClient()
        def __getattr__(self, name):
            return DummyCollection()
        async def list_collection_names(self):
            return []
        async def create_collection(self, name):
            logger.error(f"DUMMY CLIENT: Attempt to create collection {name} but MongoDB not available")
            return None
        async def command(self, *args, **kwargs):
            return {"error": "MongoDB not available"}
            
    class DummyClient:
        def __getattr__(self, name):
            return DummyDB()
        def __str__(self):
            return "DummyClient (MongoDB not available)"
            
    motor_client = DummyClient()
    motor_db = DummyDB()
    logger.warning("Using dummy MongoDB client because real connection failed")

# Collections principales
users_collection = db["users"]
images_collection = db["images"]
consents_collection = db["consents"]
logs_collection = db["logs"]
ai_results_collection = db["ai_results"]
reports_collection = db["reports"]
patients_collection = db["patients"]

# Collections asynchrones pour FastAPI
users = motor_db.users
images = motor_db.images
consents = motor_db.consents
logs = motor_db.logs
ai_results = motor_db.ai_results
reports = motor_db.reports
patients = motor_db.patients

# Création d'index pour optimiser les recherches
try:
    # Index sur les utilisateurs
    users_collection.create_index("email", unique=True)
    users_collection.create_index("role")
    
    # Index sur les images
    images_collection.create_index("owner_id")
    images_collection.create_index("image_type")
    images_collection.create_index("created_at")
    
    # Index sur les consentements
    consents_collection.create_index([("patient_id", 1), ("researcher_id", 1)], unique=True)
    
    # Index sur les logs
    logs_collection.create_index([("user_id", 1), ("timestamp", -1)])
    
    # Index sur les résultats IA
    ai_results_collection.create_index("image_id")
    
    # Index sur les rapports médicaux
    reports_collection.create_index("result_id")
    reports_collection.create_index("disease_type")
    reports_collection.create_index("patient_id")
    reports_collection.create_index("doctor_id")
    reports_collection.create_index("generated_at")
    
    # Index pour les patients
    patients_collection.create_index("email", unique=True)
    patients_collection.create_index("name")
    patients_collection.create_index("condition")
    
    # Index pour les rapports médicaux des patients
    db.medical_reports.create_index("patient_id")
    db.medical_reports.create_index("test_type")
    db.medical_reports.create_index("created_at")
    
    logger.info("Index MongoDB créés avec succès")
except Exception as e:
    logger.warning(f"Erreur lors de la création des index: {e}")

# Pour les opérations synchrones (SQLAlchemy)
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

# Création des collections nécessaires si elles n'existent pas
async def ensure_collections():
    try:
        collections = await motor_db.list_collection_names()
        required_collections = ["patients", "users", "medical_reports"]
        
        for collection in required_collections:
            if collection not in collections:
                logger.info(f"Création de la collection {collection}")
                await motor_db.create_collection(collection)
        
        logger.info("Vérification des collections terminée")
    except Exception as e:
        logger.error(f"Erreur lors de la vérification des collections: {str(e)}")

# Fonction asynchrone pour récupérer la base de données
async def get_database() -> motor.motor_asyncio.AsyncIOMotorDatabase:
    return motor_db

# Exécuter la vérification des collections au démarrage - désactivé temporairement
# pour éviter les erreurs d'initialisation asyncio
# Le cas d'utilisation principal est de s'assurer que les collections existent avant de les utiliser
# try:
#     loop = asyncio.get_event_loop()
#     loop.run_until_complete(ensure_collections())
# except RuntimeError:
#     # Gérer le cas où aucune boucle d'événements n'est présente
#     asyncio.run(ensure_collections())

# Création des collections de manière synchrone
for collection in ["patients", "users", "medical_reports"]:
    if collection not in db.list_collection_names():
        logger.info(f"Création de la collection {collection}")
        db.create_collection(collection)

# Fonction de dépendance pour injecter une session SQLAlchemy
# Cette fonction est utilisée pour compatibilité avec les modèles SQLAlchemy
# mais redirige vers MongoDB
def get_db():
    """
    Cette fonction simule une session SQLAlchemy pour la compatibilité avec les modèles.
    En réalité, elle utilise MongoDB.
    """
    # Ici, on pourrait créer une classe qui imite le comportement d'une session SQLAlchemy
    # mais qui utilise MongoDB en arrière-plan
    return db 