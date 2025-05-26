#!/usr/bin/env python3
"""
Workflow complet d'analyse d'anémie avec enregistrement blockchain
"""
import sys
import json
import os
import asyncio
import time
from datetime import datetime

# Appliquer le patch Crypto pour Web3
try:
    import Cryptodome
    sys.modules['Crypto'] = Cryptodome
    print("Patch Crypto appliqué avec succès")
except ImportError:
    print("Erreur: Module Cryptodome non trouvé")
    print("Exécutez d'abord: pip install pycryptodome")
    sys.exit(1)

# Importations des modules blockchain et AI
try:
    from blockchain.contract_interface import MedicalRecordsContract
    from services.ai_service import save_prediction_result
except ImportError as e:
    print(f"Erreur d'importation: {e}")
    print("Assurez-vous d'exécuter ce script depuis le répertoire Backend")
    sys.exit(1)

# Simuler l'extracteur d'anémie
def extract_anemia_data(image_path="path/to/blood_test.jpg"):
    """Simule l'extraction des données d'une analyse sanguine"""
    print(f"Extraction des données d'anémie depuis {image_path}")
    # Ces valeurs seraient normalement extraites de l'image
    return {
        "hemoglobin": 10.2,  # g/dL (normale: 12.0-15.5 pour les femmes, 13.5-17.5 pour les hommes)
        "mch": 25,           # pg (normale: 27-33 pg)
        "mchc": 31,          # g/dL (normale: 33-36 g/dL)
        "mcv": 75,           # fL (normale: 80-100 fL)
        "gender": "Female",  # Genre du patient
        "age": 42            # Âge du patient
    }

# Simuler le prédicteur d'anémie
def predict_anemia(patient_data):
    """Simule la prédiction d'anémie basée sur les données du patient"""
    print("Analyse des données sanguines pour détection d'anémie")
    
    # Vérifier les valeurs pour déterminer s'il y a anémie
    is_anemic = False
    risk_factors = []
    
    # Vérifier l'hémoglobine (facteur principal)
    if patient_data["gender"] == "Female" and patient_data["hemoglobin"] < 12.0:
        is_anemic = True
        risk_factors.append(f"Hémoglobine basse: {patient_data['hemoglobin']} g/dL (normale: >12.0)")
    elif patient_data["gender"] == "Male" and patient_data["hemoglobin"] < 13.5:
        is_anemic = True
        risk_factors.append(f"Hémoglobine basse: {patient_data['hemoglobin']} g/dL (normale: >13.5)")
        
    # Vérifier MCH (teneur corpusculaire moyenne en hémoglobine)
    if patient_data["mch"] < 27:
        risk_factors.append(f"MCH bas: {patient_data['mch']} pg (normale: 27-33)")
        
    # Vérifier MCHC (concentration corpusculaire moyenne en hémoglobine)
    if patient_data["mchc"] < 33:
        risk_factors.append(f"MCHC bas: {patient_data['mchc']} g/dL (normale: 33-36)")
        
    # Vérifier MCV (volume globulaire moyen)
    if patient_data["mcv"] < 80:
        risk_factors.append(f"MCV bas: {patient_data['mcv']} fL (normale: 80-100)")
    
    # Calculer la confiance selon le nombre de facteurs
    confidence = min(0.5 + (len(risk_factors) * 0.1), 0.95) if is_anemic else 0.3
    
    # Créer le message de diagnostic
    if is_anemic:
        if patient_data["mcv"] < 80:
            diagnosis = "Anémie microcytaire détectée, compatible avec anémie ferriprive"
        elif patient_data["mcv"] > 100:
            diagnosis = "Anémie macrocytaire détectée, possible carence en vitamine B12/folates"
        else:
            diagnosis = "Anémie normocytaire détectée"
    else:
        diagnosis = "Pas d'anémie détectée"
    
    # Construire le résultat
    result = {
        "success": True,
        "model_name": "anemia_model",
        "model_version": "1.0",
        "anemia_prediction": 1 if is_anemic else 0,
        "anemia_probability": confidence,
        "message": diagnosis,
        "findings": {
            "Hemoglobin": f"{patient_data['hemoglobin']} g/dL",
            "MCH": f"{patient_data['mch']} pg",
            "MCHC": f"{patient_data['mchc']} g/dL",
            "MCV": f"{patient_data['mcv']} fL",
            "Gender": patient_data["gender"],
            "Age": patient_data["age"]
        },
        "risk_factors": risk_factors
    }
    
    # Afficher un résumé
    print(f"\nDiagnostic: {diagnosis}")
    print(f"Confiance: {confidence*100:.1f}%")
    if risk_factors:
        print("Facteurs de risque identifiés:")
        for factor in risk_factors:
            print(f"- {factor}")
    
    return result

async def anemia_analysis_workflow():
    """
    Workflow complet d'analyse d'anémie avec enregistrement dans la blockchain
    """
    print("\n===== WORKFLOW D'ANALYSE D'ANÉMIE =====")
    
    # 1. Extraction des données (simulée)
    print("\n-- ÉTAPE 1: Extraction des données --")
    patient_data = extract_anemia_data()
    
    # 2. Prédiction d'anémie
    print("\n-- ÉTAPE 2: Analyse et prédiction --")
    anemia_result = predict_anemia(patient_data)
    
    # 3. Préparation des données du patient
    print("\n-- ÉTAPE 3: Préparation des données patient --")
    patient_info = {
        "name": "Marie Dupont",
        "firstName": "Marie",
        "lastName": "Dupont",
        "walletAddress": "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4",
        "age": patient_data["age"],
        "gender": patient_data["gender"]
    }
    print(f"Patient: {patient_info['name']} ({patient_info['age']} ans)")
    
    # 4. Enregistrement dans MongoDB et blockchain
    print("\n-- ÉTAPE 4: Enregistrement dans MongoDB et blockchain --")
    try:
        print("Sauvegarde des résultats...")
        result = await save_prediction_result(anemia_result, patient_info)
        
        if result and result.get("blockchain_record_id"):
            print(f"\n✅ SUCCÈS: Résultat enregistré dans la blockchain!")
            print(f"ID Transaction: {result['blockchain_record_id']}")
            print(f"URL Etherscan: https://sepolia.etherscan.io/tx/{result['blockchain_record_id']}")
            print(f"Les données du patient sont maintenant sécurisées et immuables sur la blockchain!")
        else:
            print("\n❌ ÉCHEC: Problème d'enregistrement dans la blockchain")
            print("Résultat MongoDB créé mais pas de transaction blockchain")
            print(f"ID Résultat MongoDB: {result.get('_id') if result else 'Non disponible'}")
    except Exception as e:
        print(f"\n❌ ERREUR: {str(e)}")
    
    print("\n===== FIN DU WORKFLOW =====")
    return anemia_result

if __name__ == "__main__":
    print("Démarrage du workflow d'analyse d'anémie avec intégration blockchain...")
    
    # Exécuter le workflow
    loop = asyncio.get_event_loop()
    loop.run_until_complete(anemia_analysis_workflow())
    
    print("\nWorkflow terminé!") 