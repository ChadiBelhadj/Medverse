from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from fastapi.responses import JSONResponse
from typing import Dict, Any, List, Optional
import json
from config.settings import settings
from utils.security import get_current_user, has_role
from schemas.user import UserRole
from schemas.image import ImageCreate, ImageUpdate, ImageResponse
from services import (
    upload_medical_image, get_images_by_user, get_image_by_id,
    update_image, delete_image
)

router = APIRouter()

@router.post("/upload")
async def upload_image(
    file: UploadFile = File(...),
    title: str = Form(...),
    description: Optional[str] = Form(None),
    image_type: str = Form(...),
    body_part: str = Form(...),
    metadata: Optional[str] = Form("{}"),
    # user = Depends(get_current_user)  # Authentification temporairement désactivée
):
    """
    Upload une nouvelle image médicale
    
    - **file**: Fichier image à uploader (max 166 KB)
    - **title**: Titre de l'image
    - **description**: Description optionnelle
    - **image_type**: Type d'image (xray, mri, ct, ultrasound, pathology, other)
    - **body_part**: Partie du corps concernée
    - **metadata**: Métadonnées supplémentaires au format JSON (optionnel)
    """
    # Vérifier la taille du fichier
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)
    
    if file_size > settings.max_image_size:
        raise HTTPException(
            status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            detail=f"Taille de fichier trop grande: {file_size} bytes (max: {settings.max_image_size} bytes)"
        )
    
    # Préparer les métadonnées
    try:
        metadata_dict = json.loads(metadata)
    except:
        metadata_dict = {}
    
    # Créer un dictionnaire de métadonnées complet
    image_metadata = {
        "title": title,
        "description": description,
        "image_type": image_type,
        "body_part": body_part,
        "metadata": metadata_dict
    }
    
    # Utiliser un ID utilisateur fixe pour les tests
    user_id = "64f25b9e1d78135c94b6fc18"  # ID test pour l'upload sans authentification
    
    # Uploader l'image
    result = await upload_medical_image(file, image_metadata, user_id)
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=result["error"]
        )
    
    return result

@router.get("/my-images")
async def list_my_images(
    skip: int = 0,
    limit: int = 20,
    user = Depends(get_current_user)
):
    """
    Récupère les images de l'utilisateur connecté
    
    - **skip**: Nombre d'éléments à sauter (pagination)
    - **limit**: Nombre maximal d'éléments à retourner
    """
    images = await get_images_by_user(str(user["_id"]), skip, limit)
    return {"images": images, "count": len(images)}

@router.get("/user/{user_id}")
async def list_user_images(
    user_id: str,
    skip: int = 0,
    limit: int = 20,
    user = Depends(has_role([UserRole.DOCTOR, UserRole.ADMIN]))
):
    """
    Récupère les images d'un utilisateur spécifique (médecins et admins uniquement)
    
    - **user_id**: ID de l'utilisateur
    - **skip**: Nombre d'éléments à sauter (pagination)
    - **limit**: Nombre maximal d'éléments à retourner
    """
    images = await get_images_by_user(user_id, skip, limit)
    return {"images": images, "count": len(images)}

@router.get("/{image_id}")
async def get_image(
    image_id: str,
    user = Depends(get_current_user)
):
    """
    Récupère les détails d'une image spécifique
    
    - **image_id**: ID de l'image
    """
    # Vérifier si l'utilisateur est médecin ou admin (accès à toutes les images)
    if user["role"] in [UserRole.DOCTOR.value, UserRole.ADMIN.value]:
        image = await get_image_by_id(image_id)
    else:
        # Sinon, vérifier que l'image appartient à l'utilisateur
        image = await get_image_by_id(image_id, str(user["_id"]))
    
    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Image not found or access denied"
        )
    
    return image

@router.put("/{image_id}")
async def update_image_metadata(
    image_id: str,
    update_data: ImageUpdate,
    user = Depends(get_current_user)
):
    """
    Met à jour les métadonnées d'une image
    
    - **image_id**: ID de l'image à mettre à jour
    - **update_data**: Nouvelles données (title, description, image_type, body_part, metadata)
    """
    # Convertir les données Pydantic en dictionnaire
    update_dict = update_data.dict(exclude_unset=True)
    
    # Mettre à jour l'image
    result = await update_image(image_id, update_dict, str(user["_id"]))
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["error"]
        )
    
    return result

@router.delete("/{image_id}")
async def delete_image_endpoint(
    image_id: str,
    user = Depends(get_current_user)
):
    """
    Supprime une image
    
    - **image_id**: ID de l'image à supprimer
    """
    # Vérifier si l'utilisateur est admin (peut supprimer n'importe quelle image)
    if user["role"] == UserRole.ADMIN.value:
        # Récupérer d'abord l'image pour avoir le user_id
        image = await get_image_by_id(image_id)
        if not image:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Image not found"
            )
        owner_id = image["owner_id"]
    else:
        # Pour les autres utilisateurs, ils ne peuvent supprimer que leurs propres images
        owner_id = str(user["_id"])
    
    # Supprimer l'image
    result = await delete_image(image_id, owner_id)
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=result["error"]
        )
    
    return result 