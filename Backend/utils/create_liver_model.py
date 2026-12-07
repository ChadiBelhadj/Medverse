import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
import joblib

# Chemin vers le répertoire où le modèle sera sauvegardé
MODEL_DIR = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/data/Liver"
MODEL_PATH = os.path.join(MODEL_DIR, "best_model_liver.pkl")

def create_simple_liver_model():
    """
    Crée un modèle simple de maladie du foie basé sur RandomForest
    et le sauvegarde au format pickle
    """
    # Simuler quelques données d'entraînement
    # Format: Age, Gender, Total Bilirubin, Direct Bilirubin, Alkaline Phosphotase, 
    # Alamine Aminotransferase, Aspartate Aminotransferase, Total Protiens, Albumin, A/G Ratio
    
    # Données de patients sans maladie du foie (classe 0)
    healthy_samples = [
        [35, 1, 0.8, 0.2, 200, 25, 30, 7.0, 4.0, 1.2],  # Homme jeune, valeurs normales
        [45, 0, 0.9, 0.3, 220, 30, 35, 6.8, 3.8, 1.1],  # Femme d'âge moyen, valeurs normales
        [60, 1, 1.0, 0.3, 250, 35, 40, 6.5, 3.7, 1.0],  # Homme âgé, valeurs normales
        [28, 0, 0.7, 0.1, 180, 20, 25, 7.2, 4.2, 1.3],  # Femme jeune, valeurs normales
        [50, 1, 1.1, 0.3, 270, 40, 42, 6.4, 3.6, 0.9],  # Homme d'âge moyen, valeurs limites
    ]
    
    # Données de patients avec maladie du foie (classe 1)
    diseased_samples = [
        [55, 1, 2.2, 0.7, 350, 85, 90, 5.8, 3.0, 0.7],  # Homme d'âge moyen, valeurs anormales
        [65, 0, 2.5, 0.9, 380, 90, 95, 5.5, 2.8, 0.6],  # Femme âgée, valeurs anormales
        [40, 1, 1.8, 0.6, 320, 75, 80, 5.9, 3.2, 0.8],  # Homme jeune, valeurs anormales
        [70, 1, 3.0, 1.1, 400, 100, 105, 5.2, 2.5, 0.5], # Homme âgé, valeurs très anormales
        [60, 0, 2.0, 0.7, 340, 80, 85, 5.7, 3.1, 0.7]    # Femme âgée, valeurs anormales
    ]
    
    # Combiner les données
    X = np.array(healthy_samples + diseased_samples)
    y = np.array([0] * len(healthy_samples) + [1] * len(diseased_samples))
    
    # Normaliser les caractéristiques
    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    
    # Créer et entraîner le modèle
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=5,
        random_state=42
    )
    model.fit(X_scaled, y)
    
    # Créer le répertoire si nécessaire
    os.makedirs(MODEL_DIR, exist_ok=True)
    
    # Sauvegarder le modèle au format pickle
    with open(MODEL_PATH, 'wb') as f:
        pickle.dump(model, f)
    
    print(f"Modèle sauvegardé avec succès à {MODEL_PATH}")
    
    # Sauvegarder également le scaler pour les futures prédictions
    scaler_path = os.path.join(MODEL_DIR, "liver_scaler.pkl")
    with open(scaler_path, 'wb') as f:
        pickle.dump(scaler, f)
    
    print(f"Scaler sauvegardé avec succès à {scaler_path}")
    
    # Tester une prédiction
    test_sample = np.array([[45, 1, 1.8, 0.6, 330, 78, 82, 5.8, 3.0, 0.7]])
    test_scaled = scaler.transform(test_sample)
    prediction = model.predict(test_scaled)[0]
    probas = model.predict_proba(test_scaled)[0]
    
    print(f"Test de prédiction : classe={prediction}, probabilités={probas}")
    
    return MODEL_PATH

if __name__ == "__main__":
    try:
        model_path = create_simple_liver_model()
        print(f"Création du modèle terminée ! Modèle disponible à : {model_path}")
    except Exception as e:
        print(f"Erreur lors de la création du modèle : {e}") 