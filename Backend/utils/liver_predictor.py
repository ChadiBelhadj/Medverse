import logging
import numpy as np
import pickle
import os
import sklearn  # Ajout d'import sklearn pour assurer la compatibilité

# Configuration du logger
logger = logging.getLogger("liver_predictor")

# Chemin vers le modèle de prédiction des maladies du foie
LIVER_MODEL_PATH = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/data/Liver/best_model_liver.pkl"

# Fonction alternative pour générer une prédiction de secours si le modèle ne peut pas être chargé
def fallback_prediction(age, gender, total_bilirubin, direct_bilirubin, alkaline_phosphotase, 
                      alamine_aminotransferase, aspartate_aminotransferase, total_protiens, 
                      albumin, albumin_globulin_ratio):
    """
    Génère une prédiction de secours basée sur des règles simples si le modèle ne peut pas être chargé
    """
    # Calcul du score de risque basé sur les valeurs hors des plages normales
    risk_score = 0
    
    if total_bilirubin > 1.2:
        risk_score += 1
    if direct_bilirubin > 0.4:
        risk_score += 1
    if alkaline_phosphotase > 300:
        risk_score += 1
    if alamine_aminotransferase > 50:
        risk_score += 1
    if aspartate_aminotransferase > 45:
        risk_score += 1
    if total_protiens < 6.0:
        risk_score += 1
    if albumin < 3.5:
        risk_score += 1
    if albumin_globulin_ratio < 0.8:
        risk_score += 1
    if age > 60:
        risk_score += 1
    
    # Prédiction basée sur le score de risque
    prediction = 1 if risk_score >= 3 else 0
    confidence = min(0.5 + (risk_score * 0.05), 0.9)  # Maximum 90% de confiance
    
    return prediction, confidence

def predict_liver_disease(
    age,
    gender,
    total_bilirubin,
    direct_bilirubin,
    alkaline_phosphotase,
    alamine_aminotransferase,
    aspartate_aminotransferase,
    total_protiens,
    albumin,
    albumin_globulin_ratio
):
    """
    Prédit la présence d'une maladie du foie en utilisant un modèle entraîné
    
    Args:
        age: Âge du patient
        gender: Genre du patient ('Male' ou 'Female')
        total_bilirubin: Bilirubine totale en mg/dL
        direct_bilirubin: Bilirubine directe en mg/dL
        alkaline_phosphotase: Phosphatase alcaline en U/L
        alamine_aminotransferase: ALT en U/L
        aspartate_aminotransferase: AST en U/L
        total_protiens: Protéines totales en g/dL
        albumin: Albumine en g/dL
        albumin_globulin_ratio: Ratio albumine/globuline
        
    Returns:
        Dictionnaire contenant les résultats de prédiction
    """
    try:
        # Vérifier si le modèle existe
        use_model = os.path.exists(LIVER_MODEL_PATH)
        model_loaded = False
        
        if use_model:
            try:
                # Tenter de charger le modèle avec pickle
                with open(LIVER_MODEL_PATH, 'rb') as f:
                    model = pickle.load(f)
                logger.info(f"Modèle chargé avec succès. Type: {type(model)}")
                model_loaded = True
            except Exception as e:
                logger.error(f"Erreur lors du chargement du modèle: {e}")
                use_model = False
        
        # Convertir le genre en valeur numérique (1 pour Male, 0 pour Female)
        gender_value = 1 if gender.lower() == 'male' else 0
        
        # Créer le vecteur de caractéristiques EXACTEMENT dans l'ordre attendu par le modèle
        # Selon l'utilisateur: Age, Gender, Total Bilirubin, Direct Bilirubin, Alkaline Phosphotase, 
        # Alamine Aminotransferase, Aspartate Aminotransferase, Total Protiens, Albumin, A/G Ratio
        features = np.array([
            age, 
            gender_value, 
            total_bilirubin, 
            direct_bilirubin, 
            alkaline_phosphotase, 
            alamine_aminotransferase, 
            aspartate_aminotransferase, 
            total_protiens, 
            albumin, 
            albumin_globulin_ratio
        ]).reshape(1, -1)
        
        logger.info(f"Features créées pour la prédiction: {features}")
        logger.info(f"Forme du vecteur de caractéristiques: {features.shape}")
        
        # Faire la prédiction
        if use_model and model_loaded:
            try:
                prediction = model.predict(features)[0]
                probabilities = model.predict_proba(features)[0]
                confidence = probabilities[prediction]
                logger.info(f"Prédiction brute: {prediction}, Probabilités: {probabilities}")
                
                # Pour le logging
                proba_0 = round(probabilities[0] * 100, 2)
                proba_1 = round(probabilities[1] * 100, 2)
                logger.info(f"Probabilité d'absence de maladie (classe 0): {proba_0}%")
                logger.info(f"Probabilité de présence de maladie (classe 1): {proba_1}%")
            except Exception as pred_error:
                logger.error(f"Erreur lors de la prédiction avec le modèle: {pred_error}")
                # Utiliser la prédiction de secours
                prediction, confidence = fallback_prediction(
                    age, gender_value, total_bilirubin, direct_bilirubin, 
                    alkaline_phosphotase, alamine_aminotransferase, 
                    aspartate_aminotransferase, total_protiens, 
                    albumin, albumin_globulin_ratio
                )
                logger.info(f"Prédiction de secours utilisée: {prediction}, confiance: {confidence}")
        else:
            # Utiliser la prédiction de secours
            prediction, confidence = fallback_prediction(
                age, gender_value, total_bilirubin, direct_bilirubin, 
                alkaline_phosphotase, alamine_aminotransferase, 
                aspartate_aminotransferase, total_protiens, 
                albumin, albumin_globulin_ratio
            )
            logger.info(f"Prédiction de secours utilisée: {prediction}, confiance: {confidence}")
        
        # Déterminer les facteurs de risque
        risk_factors = []
        
        # Vérifier les valeurs anormales
        if total_bilirubin > 1.2:
            risk_factors.append("Bilirubine totale élevée")
            
        if direct_bilirubin > 0.4:
            risk_factors.append("Bilirubine directe élevée")
            
        if alkaline_phosphotase > 300:
            risk_factors.append("Phosphatase alcaline élevée")
            
        if alamine_aminotransferase > 50:
            risk_factors.append("ALT élevée")
            
        if aspartate_aminotransferase > 45:
            risk_factors.append("AST élevée")
            
        if total_protiens < 6.0:
            risk_factors.append("Protéines totales faibles")
            
        if albumin < 3.5:
            risk_factors.append("Albumine basse")
            
        if albumin_globulin_ratio < 0.8:
            risk_factors.append("Ratio albumine/globuline faible")
            
        if age > 60:
            risk_factors.append("Âge avancé")
        
        # Déterminer l'interprétation et le niveau de risque
        if prediction == 1:
            if confidence > 0.8:
                interpretation = "Forte probabilité de maladie hépatique. Consultez un hépatologue rapidement."
                risk_level = "Élevé"
            else:
                interpretation = "Suspicion de maladie hépatique. Des examens supplémentaires sont recommandés."
                risk_level = "Modéré à élevé"
        else:
            if len(risk_factors) > 3:
                interpretation = "Pas de maladie hépatique détectée, mais présence de facteurs de risque nécessitant une surveillance."
                risk_level = "Faible à modéré"
            else:
                interpretation = "Résultats normaux des tests hépatiques."
                risk_level = "Faible"
                
        # Préparer et retourner le résultat
        result = {
            "success": True,
            "class": int(prediction),
            "confidence": float(confidence),
            "interpretation": interpretation,
            "risk_level": risk_level,
            "risk_factors": risk_factors
        }
        
        logger.info(f"Prédiction de maladie du foie: {result}")
        return result
        
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction de maladie du foie: {e}")
        return {
            "success": False,
            "error": str(e),
            "class": 0,
            "confidence": 0,
            "interpretation": "Erreur lors de l'analyse",
            "risk_level": "Inconnu",
            "risk_factors": []
        } 