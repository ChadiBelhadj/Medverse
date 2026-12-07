from typing import Optional, Dict, Any, List
from bson import ObjectId
from datetime import datetime
from config.database import users, users_collection
from utils.security import get_password_hash, verify_password
from schemas.user import UserCreate, UserUpdate, UserRole
import logging

# Configuration du logger
logger = logging.getLogger("user_service")

async def create_user(user_data: UserCreate) -> Dict[str, Any]:
    """
    Crée un nouvel utilisateur dans la base de données
    
    Args:
        user_data: Données de l'utilisateur à créer
        
    Returns:
        Utilisateur créé
    """
    try:
        # Vérifier si l'email existe déjà
        existing_user = await users.find_one({"email": user_data.email.lower()})
        if existing_user:
            return {"success": False, "error": "Cet email est déjà utilisé"}
        
        # Préparer les données utilisateur
        user_dict = user_data.dict()
        
        # Hasher le mot de passe
        user_dict["password"] = get_password_hash(user_dict["password"])
        
        # Ajouter des champs supplémentaires
        user_dict["created_at"] = datetime.utcnow()
        user_dict["is_active"] = True
        
        # Insérer dans la base de données
        result = await users.insert_one(user_dict)
        
        # Récupérer l'utilisateur créé
        created_user = await users.find_one({"_id": result.inserted_id})
        
        # Supprimer le mot de passe de la réponse
        if created_user:
            created_user.pop("password", None)
            logger.info(f"Utilisateur créé: {created_user['email']}")
            return {"success": True, "user": created_user}
        else:
            return {"success": False, "error": "Erreur lors de la création de l'utilisateur"}
            
    except Exception as e:
        logger.error(f"Erreur lors de la création de l'utilisateur: {e}")
        return {"success": False, "error": str(e)}

async def authenticate_user(email: str, password: str) -> Dict[str, Any]:
    """
    Authentifie un utilisateur par email et mot de passe
    
    Args:
        email: Email de l'utilisateur
        password: Mot de passe en clair
        
    Returns:
        Utilisateur authentifié ou None
    """
    try:
        # Chercher l'utilisateur par email
        user = await users.find_one({"email": email.lower()})
        
        if not user:
            return {"success": False, "error": "Identifiants invalides"}
        
        # Vérifier le mot de passe
        if not verify_password(password, user["password"]):
            return {"success": False, "error": "Identifiants invalides"}
        
        # Supprimer le mot de passe de la réponse
        user.pop("password", None)
        
        return {"success": True, "user": user}
        
    except Exception as e:
        logger.error(f"Erreur lors de l'authentification: {e}")
        return {"success": False, "error": str(e)}

async def get_user_by_id(user_id: str) -> Optional[Dict[str, Any]]:
    """
    Récupère un utilisateur par son ID
    
    Args:
        user_id: ID de l'utilisateur
        
    Returns:
        Utilisateur ou None
    """
    try:
        user = await users.find_one({"_id": ObjectId(user_id)})
        
        if user:
            # Supprimer le mot de passe de la réponse
            user.pop("password", None)
            return user
        
        return None
    except Exception as e:
        logger.error(f"Erreur lors de la récupération de l'utilisateur {user_id}: {e}")
        return None

async def update_user(user_id: str, update_data: UserUpdate) -> Dict[str, Any]:
    """
    Met à jour les informations d'un utilisateur
    
    Args:
        user_id: ID de l'utilisateur à mettre à jour
        update_data: Nouvelles données
        
    Returns:
        Utilisateur mis à jour
    """
    try:
        # Convertir les données de mise à jour en dictionnaire
        update_dict = {k: v for k, v in update_data.dict().items() if v is not None}
        
        # Hasher le mot de passe si présent
        if "password" in update_dict:
            update_dict["password"] = get_password_hash(update_dict["password"])
        
        # Ajouter la date de mise à jour
        update_dict["updated_at"] = datetime.utcnow()
        
        # Appliquer la mise à jour
        result = await users.update_one(
            {"_id": ObjectId(user_id)},
            {"$set": update_dict}
        )
        
        if result.modified_count == 0:
            return {"success": False, "error": "Utilisateur non trouvé ou aucune modification"}
        
        # Récupérer l'utilisateur mis à jour
        updated_user = await users.find_one({"_id": ObjectId(user_id)})
        
        if updated_user:
            # Supprimer le mot de passe de la réponse
            updated_user.pop("password", None)
            
            return {"success": True, "user": updated_user}
        else:
            return {"success": False, "error": "Erreur lors de la récupération de l'utilisateur mis à jour"}
            
    except Exception as e:
        logger.error(f"Erreur lors de la mise à jour de l'utilisateur {user_id}: {e}")
        return {"success": False, "error": str(e)}

async def get_users_by_role(role: UserRole, skip: int = 0, limit: int = 100) -> List[Dict[str, Any]]:
    """
    Récupère les utilisateurs par rôle
    
    Args:
        role: Rôle à filtrer
        skip: Nombre d'éléments à sauter (pagination)
        limit: Nombre maximal d'éléments à retourner
        
    Returns:
        Liste des utilisateurs
    """
    try:
        cursor = users.find({"role": role.value})
        cursor = cursor.skip(skip).limit(limit)
        
        result = []
        async for user in cursor:
            # Supprimer le mot de passe
            user.pop("password", None)
            result.append(user)
            
        return result
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des utilisateurs par rôle {role}: {e}")
        return []

async def delete_user(user_id: str) -> Dict[str, Any]:
    """
    Supprime un utilisateur
    
    Args:
        user_id: ID de l'utilisateur à supprimer
        
    Returns:
        Statut de l'opération
    """
    try:
        result = await users.delete_one({"_id": ObjectId(user_id)})
        
        if result.deleted_count == 0:
            return {"success": False, "error": "Utilisateur non trouvé"}
            
        return {"success": True, "message": "Utilisateur supprimé avec succès"}
    except Exception as e:
        logger.error(f"Erreur lors de la suppression de l'utilisateur {user_id}: {e}")
        return {"success": False, "error": str(e)} 