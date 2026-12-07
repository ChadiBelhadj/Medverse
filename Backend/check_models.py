import os
import shutil
from config.settings import settings

def check_models_directory():
    """Vérifie si le répertoire des modèles existe et contient des fichiers .pkl"""
    print(f"Chemin des modèles configuré: {settings.models_dir}")
    
    # Vérifier si le chemin existe
    if not os.path.exists(settings.models_dir):
        print(f"Le répertoire des modèles n'existe pas: {settings.models_dir}")
        
        # Créer le répertoire
        try:
            os.makedirs(settings.models_dir, exist_ok=True)
            print(f"Répertoire créé: {settings.models_dir}")
        except Exception as e:
            print(f"Erreur lors de la création du répertoire: {e}")
            return False
    else:
        print(f"Le répertoire des modèles existe.")
    
    # Lister les fichiers dans le répertoire
    try:
        files = os.listdir(settings.models_dir)
        pkl_files = [f for f in files if f.endswith('.pkl')]
        
        print(f"Fichiers trouvés dans le répertoire: {files}")
        print(f"Fichiers .pkl trouvés: {pkl_files}")
        
        if not pkl_files:
            print("ATTENTION: Aucun fichier .pkl trouvé dans le répertoire des modèles!")
            
            # Chemin du modèle de diabète
            diabetes_model_path = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/data/diabets/best_model_random_forest.joblib"
            
            if os.path.exists(diabetes_model_path):
                print(f"Modèle de diabète trouvé à: {diabetes_model_path}")
                
                # Créer un modèle factice pour tester
                create_dummy_model(settings.models_dir)
            else:
                print(f"Le modèle de diabète n'existe pas à: {diabetes_model_path}")
    except Exception as e:
        print(f"Erreur lors de la lecture du répertoire des modèles: {e}")
        return False
    
    return True

def create_dummy_model(models_dir):
    """Crée un modèle factice pour tester"""
    import pickle
    import json
    from sklearn.ensemble import RandomForestClassifier
    
    # Créer un modèle RandomForest vide
    dummy_model = RandomForestClassifier(n_estimators=10)
    
    # Enregistrer le modèle
    model_name = "dummy_xray_model"
    model_path = os.path.join(models_dir, f"{model_name}.pkl")
    
    with open(model_path, 'wb') as f:
        pickle.dump(dummy_model, f)
    
    print(f"Modèle factice créé: {model_path}")
    
    # Créer un fichier de métadonnées
    metadata = {
        "name": model_name,
        "version": "1.0",
        "description": "Modèle factice pour tester l'interface",
        "input_format": "image",
        "output_format": "classification",
        "class_names": ["Normal", "Pneumonia", "COVID-19", "Tuberculosis"]
    }
    
    metadata_path = os.path.join(models_dir, f"{model_name}_metadata.json")
    
    with open(metadata_path, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"Métadonnées créées: {metadata_path}")

if __name__ == "__main__":
    check_models_directory() 