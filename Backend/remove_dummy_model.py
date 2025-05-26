import os
from config.settings import settings

def remove_dummy_model():
    """
    Supprime les fichiers du modèle factice dummy_xray_model s'ils existent
    """
    models_dir = settings.models_dir
    
    # Vérifier si le répertoire existe
    if not os.path.exists(models_dir):
        print(f"Le répertoire des modèles n'existe pas: {models_dir}")
        return
    
    # Fichiers à supprimer
    model_file = os.path.join(models_dir, "dummy_xray_model.pkl")
    metadata_file = os.path.join(models_dir, "dummy_xray_model_metadata.json")
    
    # Supprimer le fichier du modèle
    if os.path.exists(model_file):
        try:
            os.remove(model_file)
            print(f"Fichier du modèle supprimé: {model_file}")
        except Exception as e:
            print(f"Erreur lors de la suppression du fichier modèle: {e}")
    else:
        print(f"Fichier modèle non trouvé: {model_file}")
    
    # Supprimer le fichier de métadonnées
    if os.path.exists(metadata_file):
        try:
            os.remove(metadata_file)
            print(f"Fichier de métadonnées supprimé: {metadata_file}")
        except Exception as e:
            print(f"Erreur lors de la suppression du fichier de métadonnées: {e}")
    else:
        print(f"Fichier de métadonnées non trouvé: {metadata_file}")
    
    print("Opération terminée")

if __name__ == "__main__":
    remove_dummy_model() 