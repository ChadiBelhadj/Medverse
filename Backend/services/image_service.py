from typing import Dict, Any, List, Optional
from bson import ObjectId
from datetime import datetime
import os
import shutil
import logging
from fastapi import UploadFile, HTTPException
from config.database import images
from config.settings import settings
from utils.ocr import extract_text_from_image
import aiofiles
import uuid

# Configuration du logger
logger = logging.getLogger("image_service")

async def upload_medical_image(
    file: UploadFile, 
    metadata: Dict[str, Any], 
    user_id: str
) -> Dict[str, Any]:
    """
    Gère l'upload d'une image médicale avec ses métadonnées
    
    Args:
        file: Fichier image uploadé
        metadata: Métadonnées de l'image (titre, description, type, etc.)
        user_id: ID de l'utilisateur propriétaire
        
    Returns:
        Résultat de l'opération avec les détails de l'image
    """
    try:
        # Vérifier la taille du fichier
        file.file.seek(0, 2)  # Aller à la fin du fichier
        file_size = file.file.tell()  # Obtenir la position (taille)
        file.file.seek(0)  # Revenir au début
        
        if file_size > settings.max_image_size:
            return {
                "success": False, 
                "error": f"Taille de fichier trop grande: {file_size} bytes (max: {settings.max_image_size} bytes)"
            }
            
        # Créer le dossier de stockage s'il n'existe pas
        os.makedirs(settings.uploads_dir, exist_ok=True)
        
        # Générer un nom de fichier unique
        file_ext = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        file_path = os.path.join(settings.uploads_dir, unique_filename)
        
        # Sauvegarder le fichier
        async with aiofiles.open(file_path, 'wb') as out_file:
            content = await file.read()
            await out_file.write(content)
        
        # Extraire le texte de l'image via OCR si c'est applicable
        extracted_text = None
        try:
            extracted_text = extract_text_from_image(file_path)
            logger.info(f"Texte extrait de l'image {unique_filename}: {extracted_text[:100]}...")
        except Exception as e:
            logger.warning(f"Impossible d'extraire le texte de l'image: {e}")
        
        # Préparer les données pour la base de données
        image_data = {
            "owner_id": ObjectId(user_id),
            "file_path": file_path,
            "file_size": file_size,
            "file_type": file.content_type,
            "original_filename": file.filename,
            "title": metadata.get("title", "Sans titre"),
            "description": metadata.get("description"),
            "image_type": metadata.get("image_type"),
            "body_part": metadata.get("body_part"),
            "metadata": metadata.get("metadata", {}),
            "extracted_text": extracted_text,
            "has_ai_analysis": False,
            "created_at": datetime.utcnow(),
            "updated_at": None
        }
        
        # Insérer dans la base de données
        result = await images.insert_one(image_data)
        
        # Récupérer l'image créée
        created_image = await images.find_one({"_id": result.inserted_id})
        
        if created_image:
            created_image["_id"] = str(created_image["_id"])
            created_image["owner_id"] = str(created_image["owner_id"])
            logger.info(f"Image créée: {created_image['_id']}")
            return {"success": True, "image": created_image}
        else:
            return {"success": False, "error": "Erreur lors de la création de l'image"}
            
    except Exception as e:
        logger.error(f"Erreur lors de l'upload de l'image: {e}")
        # Supprimer le fichier en cas d'erreur
        if "file_path" in locals() and os.path.exists(file_path):
            os.remove(file_path)
        return {"success": False, "error": str(e)}

async def get_images_by_user(user_id: str, skip: int = 0, limit: int = 20) -> List[Dict[str, Any]]:
    """
    Récupère les images d'un utilisateur
    
    Args:
        user_id: ID de l'utilisateur
        skip: Nombre d'éléments à sauter (pagination)
        limit: Nombre maximal d'éléments à retourner
        
    Returns:
        Liste des images
    """
    try:
        cursor = images.find({"owner_id": ObjectId(user_id)})
        cursor = cursor.sort("created_at", -1).skip(skip).limit(limit)
        
        result = []
        async for image in cursor:
            # Convertir les ObjectId en strings
            image["_id"] = str(image["_id"])
            image["owner_id"] = str(image["owner_id"])
            result.append(image)
            
        return result
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des images: {e}")
        return []

async def get_image_by_id(image_id: str, user_id: Optional[str] = None) -> Optional[Dict[str, Any]]:
    """
    Récupère une image par son ID
    
    Args:
        image_id: ID de l'image
        user_id: ID de l'utilisateur (pour vérification d'accès)
        
    Returns:
        Image ou None
    """
    try:
        query = {"_id": ObjectId(image_id)}
        
        # Si user_id est fourni, vérifier que l'image appartient à l'utilisateur
        if user_id:
            query["owner_id"] = ObjectId(user_id)
            
        image = await images.find_one(query)
        
        if image:
            # Convertir les ObjectId en strings
            image["_id"] = str(image["_id"])
            image["owner_id"] = str(image["owner_id"])
            return image
            
        return None
    except Exception as e:
        logger.error(f"Erreur lors de la récupération de l'image {image_id}: {e}")
        return None

async def update_image(image_id: str, update_data: Dict[str, Any], user_id: str) -> Dict[str, Any]:
    """
    Met à jour les métadonnées d'une image
    
    Args:
        image_id: ID de l'image à mettre à jour
        update_data: Nouvelles données
        user_id: ID de l'utilisateur (pour vérification d'accès)
        
    Returns:
        Image mise à jour
    """
    try:
        # Vérifier que l'image existe et appartient à l'utilisateur
        image = await get_image_by_id(image_id, user_id)
        
        if not image:
            return {"success": False, "error": "Image non trouvée ou accès non autorisé"}
            
        # Filtrer les champs non modifiables
        allowed_fields = ["title", "description", "image_type", "body_part", "metadata"]
        update_dict = {k: v for k, v in update_data.items() if k in allowed_fields}
        
        # Ajouter la date de mise à jour
        update_dict["updated_at"] = datetime.utcnow()
        
        # Appliquer la mise à jour
        result = await images.update_one(
            {"_id": ObjectId(image_id), "owner_id": ObjectId(user_id)},
            {"$set": update_dict}
        )
        
        if result.modified_count == 0:
            return {"success": False, "error": "Aucune modification effectuée"}
            
        # Récupérer l'image mise à jour
        updated_image = await get_image_by_id(image_id)
        
        if updated_image:
            return {"success": True, "image": updated_image}
        else:
            return {"success": False, "error": "Erreur lors de la récupération de l'image mise à jour"}
            
    except Exception as e:
        logger.error(f"Erreur lors de la mise à jour de l'image {image_id}: {e}")
        return {"success": False, "error": str(e)}

async def delete_image(image_id: str, user_id: str) -> Dict[str, Any]:
    """
    Supprime une image
    
    Args:
        image_id: ID de l'image à supprimer
        user_id: ID de l'utilisateur (pour vérification d'accès)
        
    Returns:
        Statut de l'opération
    """
    try:
        # Vérifier que l'image existe et appartient à l'utilisateur
        image = await get_image_by_id(image_id, user_id)
        
        if not image:
            return {"success": False, "error": "Image non trouvée ou accès non autorisé"}
            
        # Récupérer le chemin du fichier avant de supprimer l'entrée
        file_path = image.get("file_path")
        
        # Supprimer l'entrée de la base de données
        result = await images.delete_one({"_id": ObjectId(image_id), "owner_id": ObjectId(user_id)})
        
        if result.deleted_count == 0:
            return {"success": False, "error": "Image non trouvée ou déjà supprimée"}
            
        # Supprimer le fichier physique
        if file_path and os.path.exists(file_path):
            os.remove(file_path)
            logger.info(f"Fichier supprimé: {file_path}")
            
        return {"success": True, "message": "Image supprimée avec succès"}
    except Exception as e:
        logger.error(f"Erreur lors de la suppression de l'image {image_id}: {e}")
        return {"success": False, "error": str(e)} 