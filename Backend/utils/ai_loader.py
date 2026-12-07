import os
import logging
import time
from typing import Dict, Any, Optional, List, Tuple
import pickle
import json
from config.settings import settings
from PIL import Image
import numpy as np
from io import BytesIO

# Configuration du logger
logger = logging.getLogger("ai_loader")

# Dictionnaire contenant les modèles chargés
loaded_models = {}
model_metadata = {}

def load_model(model_name: str) -> Tuple[bool, str]:
    """
    Charge un modèle IA à partir du répertoire des modèles
    
    Args:
        model_name: Nom du modèle à charger
        
    Returns:
        Tuple (succès, message)
    """
    try:
        model_path = os.path.join(settings.models_dir, f"{model_name}.pkl")
        
        # Vérifier si le modèle existe
        if not os.path.exists(model_path):
            logger.error(f"Le modèle {model_name} n'existe pas à {model_path}")
            return False, f"Modèle {model_name} introuvable"
        
        # Vérifier si le modèle est déjà chargé
        if model_name in loaded_models:
            logger.info(f"Le modèle {model_name} est déjà chargé")
            return True, f"Modèle {model_name} déjà chargé"
        
        # Charger le modèle
        logger.info(f"Chargement du modèle {model_name} depuis {model_path}")
        start_time = time.time()
        
        with open(model_path, 'rb') as f:
            model = pickle.load(f)
            
        loaded_models[model_name] = model
        
        # Charger les métadonnées si elles existent
        metadata_path = os.path.join(settings.models_dir, f"{model_name}_metadata.json")
        if os.path.exists(metadata_path):
            with open(metadata_path, 'r') as f:
                model_metadata[model_name] = json.load(f)
        else:
            model_metadata[model_name] = {
                "name": model_name,
                "version": "1.0",
                "description": "Modèle d'analyse médicale",
                "input_format": "image",
                "output_format": "classification",
                "created_at": time.strftime("%Y-%m-%d")
            }
        
        load_time = time.time() - start_time
        logger.info(f"Modèle {model_name} chargé en {load_time:.2f} secondes")
        
        return True, f"Modèle {model_name} chargé avec succès"
    except Exception as e:
        logger.error(f"Erreur lors du chargement du modèle {model_name}: {e}")
        return False, f"Erreur: {str(e)}"

def predict_with_model(model_name: str, image_path: str = None, patient_data: Dict[str, Any] = None) -> Dict[str, Any]:
    """
    Effectue une prédiction avec un modèle IA sur une image ou des données de patient
    
    Args:
        model_name: Nom du modèle à utiliser
        image_path: Chemin vers l'image à analyser (pour les modèles d'image)
        patient_data: Données du patient (pour les modèles de prédiction)
        
    Returns:
        Résultats de la prédiction
    """
    try:
        # Charger le modèle si nécessaire
        if model_name not in loaded_models:
            success, message = load_model(model_name)
            if not success:
                return {"error": message, "success": False}
        
        model = loaded_models[model_name]
        metadata = model_metadata.get(model_name, {})
        input_format = metadata.get("input_format", "image")
        
        # Vérifier si c'est un modèle de diabète ou similaire (données tabulaires)
        if input_format == "tabular" and patient_data is not None:
            # Traiter les données tabulaires pour la prédiction
            input_features = metadata.get("input_features", [])
            if not input_features:
                return {"success": False, "error": "Caractéristiques d'entrée non définies pour le modèle"}
            
            # Préparer les données pour la prédiction
            try:
                # Créer un array numpy à partir des données du patient
                input_data = [patient_data.get(feature.lower().replace(" ", "_"), 0) for feature in input_features]
                input_data = np.array([input_data])
                
                # Effectuer la prédiction
                prediction_class = model.predict(input_data)[0]
                
                # Obtenir les probabilités si disponibles
                if hasattr(model, 'predict_proba'):
                    probabilities = model.predict_proba(input_data)[0]
                    confidence = float(probabilities[prediction_class]) if len(probabilities) > prediction_class else 0.9
                else:
                    confidence = 0.9  # Valeur par défaut
                
                # Obtenir le label pour la classe prédite
                class_names = metadata.get("class_names", [])
                prediction_label = class_names[prediction_class] if class_names and len(class_names) > prediction_class else f"class_{prediction_class}"
                
                return {
                    "success": True,
                    "model_name": model_name,
                    "model_version": metadata.get("version", "1.0"),
                    "prediction": {
                        "class": int(prediction_class),
                        "label": prediction_label,
                        "confidence": confidence
                    },
                    "probabilities": {class_name: float(prob) for class_name, prob in zip(class_names, probabilities)} if 'probabilities' in locals() else {}
                }
            except Exception as e:
                logger.error(f"Erreur lors de la prédiction tabulaire: {e}")
                return {"success": False, "error": str(e)}
        
        # Si ce n'est pas un modèle tabulaire ou si aucune donnée patient n'est fournie,
        # traiter comme un modèle d'image
        if not image_path:
            return {"success": False, "error": "Chemin d'image requis pour les modèles d'image"}
        
        # Prétraiter l'image
        img = Image.open(image_path)
        img = img.resize((224, 224))  # Taille standard pour beaucoup de modèles
        img_array = np.array(img)
        
        # Normaliser si nécessaire
        if img_array.max() > 1:
            img_array = img_array / 255.0
            
        # Ajouter dimension batch si nécessaire
        if len(img_array.shape) == 3:
            img_array = np.expand_dims(img_array, axis=0)
        
        # Effectuer la prédiction
        start_time = time.time()
        
        # Adapter le code selon le type de modèle (ici exemple générique)
        try:
            prediction = model.predict(img_array)
            confidence = float(np.max(prediction))
            prediction_class = int(np.argmax(prediction))
            
            # Interpréter le résultat (à adapter selon les métadonnées)
            class_names = metadata.get("class_names", [])
            
            prediction_label = class_names[prediction_class] if class_names and len(class_names) > prediction_class else f"class_{prediction_class}"
            
        except Exception as model_error:
            # Fallback pour d'autres types de modèles
            logger.warning(f"Erreur avec modèle standard, essai de méthode alternative: {model_error}")
            
            # Méthode alternative
            if hasattr(model, 'predict_proba'):
                prediction = model.predict_proba([img_array.flatten()])[0]
                confidence = float(np.max(prediction))
                prediction_class = int(np.argmax(prediction))
                prediction_label = f"class_{prediction_class}"
            else:
                prediction_class = model.predict([img_array.flatten()])[0]
                confidence = 0.9  # Valeur par défaut
                prediction_label = f"class_{prediction_class}"
        
        processing_time = time.time() - start_time
        
        # Construire le résultat
        result = {
            "success": True,
            "model_name": model_name,
            "model_version": metadata.get("version", "1.0"),
            "prediction": {
                "class": prediction_class,
                "label": prediction_label,
                "confidence": confidence
            },
            "processing_time": processing_time
        }
        
        return result
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction avec {model_name}: {e}")
        return {
            "success": False,
            "error": str(e),
            "model_name": model_name
        }

def get_available_models() -> List[Dict[str, Any]]:
    """
    Récupère la liste des modèles disponibles dans le répertoire des modèles
    
    Returns:
        Liste des modèles avec leurs métadonnées
    """
    models = []
    
    try:
        # Parcourir le répertoire des modèles
        print(f"Recherche de modèles dans le répertoire: {settings.models_dir}")
        
        if not os.path.exists(settings.models_dir):
            print(f"ERREUR: Le répertoire {settings.models_dir} n'existe pas!")
            return []
            
        all_files = os.listdir(settings.models_dir)
        print(f"Fichiers trouvés: {all_files}")
        
        # Chercher les fichiers .pkl, .joblib et autres extensions de modèles
        model_files = [f for f in all_files if f.endswith(('.pkl', '.joblib', '.h5', '.keras'))]
        print(f"Fichiers de modèles trouvés: {model_files}")
        
        for filename in model_files:
            model_name = os.path.splitext(filename)[0]
            
            # Ignorer le modèle factice s'il existe
            if model_name == "dummy_xray_model":
                continue
                
            # Essayer de charger les métadonnées
            metadata_path = os.path.join(settings.models_dir, f"{model_name}_metadata.json")
            metadata = {}
            
            if os.path.exists(metadata_path):
                with open(metadata_path, 'r') as f:
                    metadata = json.load(f)
            else:
                metadata = {
                    "name": model_name,
                    "version": "1.0",
                    "description": "Modèle d'analyse médicale",
                    "input_format": "image",
                    "output_format": "classification",
                    "created_at": time.strftime("%Y-%m-%d")
                }
            
            models.append({
                "name": model_name,
                "metadata": metadata,
                "loaded": model_name in loaded_models
            })
        
        # Ne plus créer de modèle factice automatiquement
        
        return models
    except Exception as e:
        logger.error(f"Erreur lors de la récupération des modèles: {e}")
        print(f"EXCEPTION lors de la récupération des modèles: {e}")
        
        # Ne plus renvoyer de modèle factice en cas d'erreur
        return [] 