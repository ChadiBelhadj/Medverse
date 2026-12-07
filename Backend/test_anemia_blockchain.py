#!/usr/bin/env python3
"""
Test d'enregistrement des analyses d'anémie dans la blockchain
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

async def test_anemia_blockchain():
    """
    Teste l'enregistrement d'un résultat d'analyse d'anémie dans la blockchain
    """
    print("\n===== TEST ENREGISTREMENT ANÉMIE DANS BLOCKCHAIN =====")
    
    # Simuler un résultat d'analyse d'anémie
    anemia_result = {
        "success": True,
        "model_name": "anemia_model",
        "model_version": "1.0",
        "anemia_prediction": 1,  # 1 = anémie détectée, 0 = pas d'anémie
        "anemia_probability": 0.87,
        "message": "Anémie détectée avec une probabilité élevée",
        "findings": {
            "Hemoglobin": "10.2 g/dL",
            "MCH": "25 pg",
            "MCHC": "31 g/dL",
            "MCV": "75 fL",
            "Gender": "Female",
            "Age": 45
        }
    }
    
    # Informations du patient (simulées)
    patient_data = {
        "name": "Test Patient",
        "firstName": "Test",
        "lastName": "Patient",
        "walletAddress": "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4"
    }
    
    print("Données de test:")
    print(f"- Prédiction: {'Anémie détectée' if anemia_result['anemia_prediction'] == 1 else 'Pas d\'anémie'}")
    print(f"- Probabilité: {anemia_result['anemia_probability'] * 100:.1f}%")
    print(f"- Patient: {patient_data['name']} ({patient_data['walletAddress'][:10]}...)")
    
    # Enregistrer dans MongoDB et sur la blockchain
    print("\nEnregistrement des résultats...")
    try:
        result = await save_prediction_result(anemia_result, patient_data)
        
        if result and result.get("blockchain_record_id"):
            print(f"\n✅ SUCCÈS: Résultat enregistré dans la blockchain!")
            print(f"ID Transaction: {result['blockchain_record_id']}")
            print(f"URL Etherscan: https://sepolia.etherscan.io/tx/{result['blockchain_record_id']}")
        else:
            print("\n❌ ÉCHEC: Problème d'enregistrement dans la blockchain")
            print("Résultat MongoDB créé mais pas de transaction blockchain")
            print(f"ID Résultat MongoDB: {result.get('_id') if result else 'Non disponible'}")
    except Exception as e:
        print(f"\n❌ ERREUR: {str(e)}")
        
    print("\n===== FIN DU TEST =====")

async def test_direct_contract():
    """
    Teste directement le contrat intelligent sans passer par le service AI
    """
    print("\n===== TEST DIRECT DU CONTRAT ANÉMIE =====")
    
    try:
        # Initialiser le contrat
        contract = MedicalRecordsContract()
        
        # Préparer les données pour la blockchain
        patient_address = "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4"
        patient_name = "Test Direct Patient"
        diagnosis = "IA Anémie: Test direct"
        date = datetime.utcnow().strftime("%Y-%m-%d")
        
        # Données additionnelles en format JSON
        additional_data = json.dumps({
            "model": "anemia_model",
            "anemia_prediction": 1,
            "anemia_probability": 0.92,
            "findings": {
                "Hemoglobin": "9.8 g/dL",
                "MCH": "24 pg"
            },
            "timestamp": int(time.time())
        })
        
        print("Tentative d'ajout direct au contrat...")
        print(f"Patient: {patient_name}")
        print(f"Diagnostic: {diagnosis}")
        print(f"Date: {date}")
        
        # Enregistrer sur la blockchain
        record_id = contract.add_medical_record(
            patient_address,
            patient_name,
            diagnosis,
            date,
            additional_data
        )
        
        if record_id:
            print(f"\n✅ SUCCÈS: Enregistrement direct réussi!")
            print(f"ID Transaction: {record_id}")
            print(f"URL Etherscan: https://sepolia.etherscan.io/tx/{record_id}")
        else:
            print("\n❌ ÉCHEC: Problème d'enregistrement direct dans la blockchain")
    except Exception as e:
        print(f"\n❌ ERREUR: {str(e)}")
        
    print("\n===== FIN DU TEST DIRECT =====")

if __name__ == "__main__":
    print("Démarrage des tests d'enregistrement d'anémie dans la blockchain...")
    
    # Exécuter les tests
    loop = asyncio.get_event_loop()
    loop.run_until_complete(test_anemia_blockchain())
    loop.run_until_complete(test_direct_contract())
    
    print("\nTests terminés!") 