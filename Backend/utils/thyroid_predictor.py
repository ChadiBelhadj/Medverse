import logging
import numpy as np
import pickle
import os
import tensorflow as tf
from tensorflow.keras.models import load_model

# Configuration du logger
logger = logging.getLogger("thyroid_predictor")

# Chemins vers le modèle et le scaler pour la prédiction des maladies thyroïdiennes
THYROID_MODEL_PATH = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/model AI/thyroid disease/model_thyroid.keras"
THYROID_SCALER_PATH = "C:/Users/bouha/OneDrive/Dokumente/PFE/data et model AI/model AI/thyroid disease/scaler.pkl"

def fallback_prediction(age, sex, *args):
    """
    Génère une prédiction de secours basée sur des règles simples si le modèle ne peut pas être chargé
    """
    # Calcul du score de risque basé sur des règles simples
    risk_score = 0
    
    # Vérification des facteurs de risque
    if age > 60:
        risk_score += 1
    # Plus l'âge est élevé, plus le risque est grand
    if age > 45:
        risk_score += 0.5
    
    # Taux de TSH (si disponible dans args)
    try:
        tsh_index = 17  # Index de TSH dans les paramètres
        tsh = float(args[tsh_index])
        if tsh > 4.5:  # TSH élevé = hypothyroïdie
            risk_score += 2
        elif tsh < 0.1:  # TSH bas = hyperthyroïdie
            risk_score += 2
    except (IndexError, ValueError, TypeError):
        pass
    
    # Taux de T3 (si disponible dans args)
    try:
        t3_index = 19  # Index de T3 dans les paramètres
        t3 = float(args[t3_index])
        if t3 > 2.0:  # T3 élevé = hyperthyroïdie
            risk_score += 1.5
        elif t3 < 0.8:  # T3 bas = hypothyroïdie
            risk_score += 1.5
    except (IndexError, ValueError, TypeError):
        pass
    
    # Taux de TT4 (si disponible dans args)
    try:
        tt4_index = 21  # Index de TT4 dans les paramètres
        tt4 = float(args[tt4_index])
        if tt4 > 12.0:  # TT4 élevé = hyperthyroïdie
            risk_score += 1.5
        elif tt4 < 5.0:  # TT4 bas = hypothyroïdie
            risk_score += 1.5
    except (IndexError, ValueError, TypeError):
        pass
    
    # Prédiction basée sur le score de risque
    prediction = 1 if risk_score >= 3 else 0
    confidence = min(0.5 + (risk_score * 0.05), 0.9)  # Maximum 90% de confiance
    
    return prediction, confidence

def predict_thyroid_disease(
    age, sex, on_thyroxine, query_on_thyroxine, on_antithyroid_medication,
    sick, pregnant, thyroid_surgery, i131_treatment, query_hypothyroid,
    query_hyperthyroid, lithium, goitre, tumor, hypopituitary, psych,
    tsh_measured, tsh, t3_measured, t3, tt4_measured, tt4,
    t4u_measured, t4u, fti_measured, fti, tbg_measured, tbg=None
):
    """
    Prédit la présence d'une maladie thyroïdienne en utilisant un modèle TensorFlow
    
    Args:
        age: Âge du patient
        sex: Genre du patient (0 pour Female, 1 pour Male)
        on_thyroxine: Si le patient est sous thyroxine (0/1)
        query_on_thyroxine: Si le patient a été questionné sur la thyroxine (0/1)
        on_antithyroid_medication: Si le patient est sous médication antithyroïdienne (0/1)
        sick: Si le patient est malade (0/1)
        pregnant: Si la patiente est enceinte (0/1)
        thyroid_surgery: Si le patient a subi une chirurgie thyroïdienne (0/1)
        i131_treatment: Si le patient a reçu un traitement I131 (0/1)
        query_hypothyroid: Si le patient a été questionné sur l'hypothyroïdie (0/1)
        query_hyperthyroid: Si le patient a été questionné sur l'hyperthyroïdie (0/1)
        lithium: Si le patient prend du lithium (0/1)
        goitre: Si le patient a un goitre (0/1)
        tumor: Si le patient a une tumeur (0/1)
        hypopituitary: Si le patient souffre d'hypopituitarisme (0/1)
        psych: Si le patient a des problèmes psychiatriques (0/1)
        tsh_measured: Si le TSH a été mesuré (0/1)
        tsh: Valeur du TSH
        t3_measured: Si le T3 a été mesuré (0/1)
        t3: Valeur du T3
        tt4_measured: Si le TT4 a été mesuré (0/1)
        tt4: Valeur du TT4
        t4u_measured: Si le T4U a été mesuré (0/1)
        t4u: Valeur du T4U
        fti_measured: Si le FTI a été mesuré (0/1)
        fti: Valeur du FTI
        tbg_measured: Si le TBG a été mesuré (0/1)
        tbg: Valeur du TBG (optionnel)
        
    Returns:
        Dictionnaire contenant les résultats de prédiction
    """
    try:
        # Vérifier si le modèle et le scaler existent
        use_model = os.path.exists(THYROID_MODEL_PATH) and os.path.exists(THYROID_SCALER_PATH)
        model_loaded = False
        scaler_loaded = False
        
        if use_model:
            try:
                # Charger le modèle TensorFlow
                model = load_model(THYROID_MODEL_PATH)
                logger.info(f"Modèle thyroïdien chargé avec succès. Type: {type(model)}")
                model_loaded = True
                
                # Charger le scaler
                with open(THYROID_SCALER_PATH, 'rb') as f:
                    scaler = pickle.load(f)
                logger.info("Scaler chargé avec succès")
                scaler_loaded = True
            except Exception as e:
                logger.error(f"Erreur lors du chargement du modèle ou du scaler: {e}")
                use_model = False
        
        # Créer le vecteur de caractéristiques EXACTEMENT dans l'ordre attendu par le modèle
        features = np.array([
            age, sex, on_thyroxine, query_on_thyroxine, on_antithyroid_medication,
            sick, pregnant, thyroid_surgery, i131_treatment, query_hypothyroid,
            query_hyperthyroid, lithium, goitre, tumor, hypopituitary, psych,
            tsh_measured, tsh, t3_measured, t3, tt4_measured, tt4,
            t4u_measured, t4u, fti_measured, fti, tbg_measured, 
            0 if tbg is None else tbg  # Default value for TBG if not provided
        ]).reshape(1, -1)
        
        logger.info(f"Features créées pour la prédiction: {features}")
        logger.info(f"Forme du vecteur de caractéristiques: {features.shape}")
        
        # Faire la prédiction
        if use_model and model_loaded and scaler_loaded:
            try:
                # Appliquer la mise à l'échelle
                features_scaled = scaler.transform(features)
                
                # Prédiction
                prediction_prob = model.predict(features_scaled)[0][0]
                prediction = 1 if prediction_prob > 0.5 else 0
                confidence = float(prediction_prob if prediction == 1 else 1 - prediction_prob)
                
                logger.info(f"Prédiction brute: {prediction}, Probabilité: {prediction_prob}")
            except Exception as pred_error:
                logger.error(f"Erreur lors de la prédiction avec le modèle: {pred_error}")
                # Utiliser la prédiction de secours
                prediction, confidence = fallback_prediction(age, sex, 
                    on_thyroxine, query_on_thyroxine, on_antithyroid_medication,
                    sick, pregnant, thyroid_surgery, i131_treatment, query_hypothyroid,
                    query_hyperthyroid, lithium, goitre, tumor, hypopituitary, psych,
                    tsh_measured, tsh, t3_measured, t3, tt4_measured, tt4,
                    t4u_measured, t4u, fti_measured, fti, tbg_measured, tbg
                )
                logger.info(f"Prédiction de secours utilisée: {prediction}, confiance: {confidence}")
        else:
            # Utiliser la prédiction de secours
            prediction, confidence = fallback_prediction(age, sex, 
                on_thyroxine, query_on_thyroxine, on_antithyroid_medication,
                sick, pregnant, thyroid_surgery, i131_treatment, query_hypothyroid,
                query_hyperthyroid, lithium, goitre, tumor, hypopituitary, psych,
                tsh_measured, tsh, t3_measured, t3, tt4_measured, tt4,
                t4u_measured, t4u, fti_measured, fti, tbg_measured, tbg
            )
            logger.info(f"Prédiction de secours utilisée: {prediction}, confiance: {confidence}")
        
        # Déterminer les facteurs de risque
        risk_factors = []
        
        # Vérifier les valeurs anormales
        if age > 60:
            risk_factors.append("Âge avancé")
            
        if thyroid_surgery == 1:
            risk_factors.append("Antécédent de chirurgie thyroïdienne")
            
        if on_thyroxine == 1:
            risk_factors.append("Sous traitement à la thyroxine")
            
        if on_antithyroid_medication == 1:
            risk_factors.append("Sous médication antithyroïdienne")
            
        if tsh is not None:
            if tsh > 4.5:
                risk_factors.append("TSH élevé (possible hypothyroïdie)")
            elif tsh < 0.1:
                risk_factors.append("TSH bas (possible hyperthyroïdie)")
                
        if t3 is not None:
            if t3 > 2.0:
                risk_factors.append("T3 élevé (possible hyperthyroïdie)")
            elif t3 < 0.8:
                risk_factors.append("T3 bas (possible hypothyroïdie)")
                
        if tt4 is not None:
            if tt4 > 12.0:
                risk_factors.append("TT4 élevé (possible hyperthyroïdie)")
            elif tt4 < 5.0:
                risk_factors.append("TT4 bas (possible hypothyroïdie)")
        
        # Déterminer l'interprétation et le niveau de risque
        if prediction == 1:
            if confidence > 0.8:
                interpretation = "Forte probabilité de maladie thyroïdienne. Consultez un endocrinologue rapidement."
                risk_level = "Élevé"
            else:
                interpretation = "Suspicion de maladie thyroïdienne. Des examens supplémentaires sont recommandés."
                risk_level = "Modéré à élevé"
                
            # Déterminer le type potentiel de trouble thyroïdien
            thyroid_type = "Indéterminé"
            if tsh is not None and t3 is not None and tt4 is not None:
                if tsh > 4.5 and (t3 < 0.8 or tt4 < 5.0):
                    thyroid_type = "Hypothyroïdie"
                elif tsh < 0.1 and (t3 > 2.0 or tt4 > 12.0):
                    thyroid_type = "Hyperthyroïdie"
        else:
            if len(risk_factors) > 2:
                interpretation = "Pas de maladie thyroïdienne détectée, mais présence de facteurs de risque nécessitant une surveillance."
                risk_level = "Faible à modéré"
                thyroid_type = "Normal avec facteurs de risque"
            else:
                interpretation = "Fonction thyroïdienne normale."
                risk_level = "Faible"
                thyroid_type = "Normal"
                
        # Préparer et retourner le résultat
        result = {
            "success": True,
            "class": int(prediction),
            "confidence": float(confidence),
            "thyroid_type": thyroid_type,
            "interpretation": interpretation,
            "risk_level": risk_level,
            "risk_factors": risk_factors
        }
        
        logger.info(f"Prédiction de maladie thyroïdienne: {result}")
        return result
        
    except Exception as e:
        logger.error(f"Erreur lors de la prédiction de maladie thyroïdienne: {e}")
        return {
            "success": False,
            "error": str(e),
            "class": 0,
            "confidence": 0,
            "thyroid_type": "Indéterminé",
            "interpretation": "Erreur lors de l'analyse",
            "risk_level": "Inconnu",
            "risk_factors": []
        } 