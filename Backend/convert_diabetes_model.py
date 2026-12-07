import os
import joblib
import pickle
import json
import numpy as np
from config.settings import settings
import shutil

def convert_diabetes_model():
    """
    Convertit le modèle de diabète au format joblib vers un format pkl compatible
    et crée les métadonnées nécessaires
    """
    # Emplacement du modèle original
    source_model_path = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/data/diabets/best_model_random_forest.joblib"
    
    # Dossier cible pour le modèle converti
    target_dir = settings.models_dir
    os.makedirs(target_dir, exist_ok=True)
    
    # Nom du nouveau modèle
    model_name = "diabetes_model"
    
    try:
        print(f"Tentative de chargement du modèle depuis: {source_model_path}")
        model = joblib.load(source_model_path)
        
        # Tester le modèle pour vérifier qu'il fonctionne
        test_data = np.array([[0, 137, 40, 35, 168, 43.1, 2.288, 33]])
        try:
            prediction = model.predict(test_data)
            probability = model.predict_proba(test_data)[:, 1]
            print(f"Test de prédiction réussi: {prediction[0]} avec probabilité {probability[0]:.4f}")
        except Exception as e:
            print(f"Erreur lors du test de prédiction: {e}")
        
        # Enregistrer le modèle au format pkl
        target_model_path = os.path.join(target_dir, f"{model_name}.pkl")
        print(f"Enregistrement du modèle au format pkl: {target_model_path}")
        
        with open(target_model_path, 'wb') as f:
            pickle.dump(model, f)
        
        # Créer un fichier de métadonnées
        metadata = {
            "name": model_name,
            "version": "1.0",
            "description": "Modèle de prédiction du diabète (Random Forest)",
            "input_format": "tabular",
            "output_format": "classification",
            "class_names": ["Non diabétique", "Diabétique"],
            "input_features": [
                "Grossesses", "Glucose", "Pression artérielle", 
                "Épaisseur de peau", "Insuline", "IMC", 
                "Fonction pedigree du diabète", "Âge"
            ]
        }
        
        metadata_path = os.path.join(target_dir, f"{model_name}_metadata.json")
        print(f"Création du fichier de métadonnées: {metadata_path}")
        
        with open(metadata_path, 'w') as f:
            json.dump(metadata, f, indent=2)
        
        print(f"Conversion réussie. Le modèle est maintenant disponible à: {target_model_path}")
        return True
    except Exception as e:
        print(f"Erreur lors de la conversion du modèle: {e}")
        return False

if __name__ == "__main__":
    convert_diabetes_model() 