import os
import json
from typing import List

# Try importing from pydantic_settings first (for V2)
try:
    from pydantic_settings import BaseSettings
    print("Using pydantic_settings.BaseSettings (Pydantic V2)")
except ImportError:
    # Fall back to pydantic for V1
    from pydantic import BaseSettings
    print("Using pydantic.BaseSettings (Pydantic V1)")

class Settings(BaseSettings):
    mongodb_url: str = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
    mongodb_db: str = os.getenv("MONGODB_DB", "medical_ai_platform")
    debug: bool = os.getenv("DEBUG", "true").lower() == "true"
    uploads_dir: str = os.getenv("UPLOADS_DIR", "uploads")
    secret_key: str = os.getenv("SECRET_KEY", "your-secret-key-for-jwt-should-be-very-long-and-random")
    access_token_expire_minutes: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))  # Extended to 24 hours
    models_dir: str = os.getenv("MODELS_DIR", "models")
    algorithm: str = os.getenv("JWT_ALGORITHM", "HS256")  # Algorithme JWT par défaut
    max_image_size: int = int(os.getenv("MAX_IMAGE_SIZE", "10485760"))  # 10MB par défaut
    
    allow_credentials: bool = True
    allow_methods: List[str] = ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"]
    allow_headers: List[str] = ["*"]
    
    # Autoriser toutes les origines en mode développement 
    origins: List[str] = [
        "http://localhost",
        "http://localhost:3000",  # Frontend React
        "http://localhost:8000",  # Backend
        "*"
    ]
    
    @property
    def mongo_uri(self):
        return self.mongodb_url
    
    # Pour garantir la compatibilité avec les anciens noms
    @property
    def mongo_db(self):
        return self.mongodb_db
        
    class Config:
        env_file = ".env"

# Créer une instance globale de Settings
try:
    settings = Settings()
except Exception as e:
    print(f"Erreur lors de l'initialisation des paramètres: {str(e)}")
    # Fallback to default settings with minimal configuration
    from pydantic import BaseModel
    class FallbackSettings(BaseModel):
        mongodb_url: str = "mongodb://localhost:27017"
        mongodb_db: str = "medical_ai_platform"
        debug: bool = True
        uploads_dir: str = "uploads"
        models_dir: str = "models"
        origins: List[str] = ["*"]
        mongo_uri: str = "mongodb://localhost:27017"
        mongo_db: str = "medical_ai_platform"
        allow_credentials: bool = True
        allow_methods: List[str] = ["*"]
        allow_headers: List[str] = ["*"]
        secret_key: str = "fallback-secret-key"
        access_token_expire_minutes: int = 30
        algorithm: str = "HS256"  # Algorithme JWT par défaut pour le repli
        max_image_size: int = 10485760  # 10MB par défaut
    
    settings = FallbackSettings()
    print("Using fallback settings")

# En mode déboggage, afficher les paramètres
if getattr(settings, "debug", True):
    print("🔧 Paramètres de configuration:")
    print(json.dumps({
        "mongodb_url": settings.mongodb_url,
        "mongodb_db": settings.mongodb_db,
        "debug": getattr(settings, "debug", True),
        "uploads_dir": settings.uploads_dir,
        "models_dir": settings.models_dir,
        "origins": settings.origins if isinstance(settings.origins, list) else ["*"],
        "max_image_size": settings.max_image_size
    }, indent=2)) 