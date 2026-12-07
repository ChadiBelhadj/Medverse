#!/usr/bin/env python3
"""
Test d'enregistrement d'un résultat d'IA dans la blockchain avec le patch Crypto corrigé
"""
import sys
import json
import time
from datetime import datetime

# Appliquer le patch Crypto (cette partie est critique)
try:
    import Cryptodome
    sys.modules['Crypto'] = Cryptodome
    print("Patch Crypto appliqué avec succès")
except ImportError:
    print("Erreur: Module Cryptodome non trouvé")
    print("Exécutez d'abord: pip install pycryptodome")
    sys.exit(1)

# Maintenant on peut importer web3 et d'autres dépendances
from web3 import Web3
from web3.middleware import geth_poa_middleware

# Configuration
PROVIDER_URL = "https://sepolia.infura.io/v3/617612ef4d4343b0bd31742cb608dc89"
CONTRACT_ADDRESS = "0xcca2CF77A280FCb5B3E7De66db15e6f01C75779e"
PRIVATE_KEY = "0de405ddcd7ae0dcdb38e495e2f70f050619519737c9f263b365bcb4056ab709"
GAS_LIMIT = 300000

# Fonction pour charger l'ABI du contrat
def load_abi():
    import os
    
    # Plusieurs chemins possibles pour l'ABI
    possible_paths = [
        os.path.join("contracts", "MedicalRecords.abi.json"),
        os.path.join("blockchain", "MedicalRecords.abi.json"),
        os.path.join("Backend", "contracts", "MedicalRecords.abi.json"),
        os.path.join("Backend", "blockchain", "MedicalRecords.abi.json")
    ]
    
    for path in possible_paths:
        if os.path.exists(path):
            print(f"ABI trouvé à: {path}")
            with open(path, "r") as f:
                return json.load(f)
    
    # Si aucun chemin n'a fonctionné, on utilise le chemin absolu
    print("Erreur: ABI non trouvé dans les chemins standards")
    print("Entrez le chemin complet vers le fichier ABI:")
    abi_path = input("> ")
    
    if os.path.exists(abi_path):
        with open(abi_path, "r") as f:
            return json.load(f)
    else:
        print(f"Erreur: Fichier {abi_path} introuvable")
        sys.exit(1)

# Connexion à Ethereum et au contrat
print("Connexion à Ethereum Sepolia...")
web3 = Web3(Web3.HTTPProvider(PROVIDER_URL))
web3.middleware_onion.inject(geth_poa_middleware, layer=0)

if not web3.is_connected():
    print("Erreur: Impossible de se connecter à Ethereum")
    sys.exit(1)

print(f"Connexion réussie! Dernier bloc: {web3.eth.block_number}")

# Chargement du compte
account = web3.eth.account.from_key(PRIVATE_KEY)
address = account.address
print(f"Compte: {address}")

balance = web3.eth.get_balance(address)
balance_eth = Web3.from_wei(balance, 'ether')
print(f"Solde: {balance_eth} ETH")

# Chargement du contrat
try:
    abi = load_abi()
    contract = web3.eth.contract(address=CONTRACT_ADDRESS, abi=abi)
    print(f"Contrat chargé avec succès à l'adresse {CONTRACT_ADDRESS}")
except Exception as e:
    print(f"Erreur lors du chargement du contrat: {e}")
    sys.exit(1)

# Simulation d'un résultat d'IA
ai_result = {
    "_id": "sim_" + str(int(time.time())),
    "model_name": "diabetes_predictor",
    "confidence": 0.85,
    "diagnosis": "Risque modéré de diabète",
    "findings": {
        "glucose": 155,
        "bmi": 28.5,
        "age": 45
    }
}
print("\n=== SIMULATION RÉSULTAT IA ===")
print(f"ID: {ai_result['_id']}")
print(f"Modèle: {ai_result['model_name']}")
print(f"Diagnostic: {ai_result['diagnosis']}")
print(f"Confiance: {ai_result['confidence']}")

# Enregistrement dans la blockchain
print("\n=== ENREGISTREMENT DANS LA BLOCKCHAIN ===")
try:
    # Utiliser l'adresse du compte admin comme patient (pour simplifier)
    patient_address = address
    patient_name = "Patient Test"
    diagnosis = f"IA {ai_result['model_name']}: {ai_result['diagnosis']}"
    date = datetime.now().strftime("%Y-%m-%d")
    
    # Préparer les données blockchain (version simplifiée pour la blockchain)
    blockchain_data = json.dumps({
        "model": ai_result['model_name'],
        "confidence": float(ai_result['confidence']),
        "ai_result_id": ai_result['_id'],
        "findings_summary": str(ai_result['findings'])[:100],
        "timestamp": int(time.time())
    })
    
    print(f"Diagnostic: {diagnosis}")
    print(f"Date: {date}")
    
    # Construire la transaction
    print("Construction de la transaction...")
    nonce = web3.eth.get_transaction_count(address)
    print(f"Nonce: {nonce}")
    
    # Enregistrer un patient d'abord (si pas déjà enregistré)
    try:
        print("Enregistrement du patient...")
        tx = contract.functions.registerPatient(
            patient_address,
            patient_name
        ).build_transaction({
            'from': address,
            'gas': GAS_LIMIT,
            'gasPrice': web3.eth.gas_price,
            'nonce': nonce
        })
        
        signed_tx = web3.eth.account.sign_transaction(tx, PRIVATE_KEY)
        tx_hash = web3.eth.send_raw_transaction(signed_tx.rawTransaction)
        
        receipt = web3.eth.wait_for_transaction_receipt(tx_hash, timeout=60)
        if receipt.status == 1:
            print("✅ Patient enregistré avec succès!")
        else:
            print("⚠️ Le patient existe peut-être déjà ou l'enregistrement a échoué")
    except Exception as e:
        print(f"⚠️ Erreur d'enregistrement du patient (il existe peut-être déjà): {e}")
    
    # Ajouter le dossier médical avec le résultat d'IA
    print("\nAjout du dossier médical avec résultat d'IA...")
    nonce = web3.eth.get_transaction_count(address)
    tx = contract.functions.addRecord(
        patient_address,
        patient_name,
        diagnosis,
        date,
        blockchain_data
    ).build_transaction({
        'from': address,
        'gas': GAS_LIMIT,
        'gasPrice': web3.eth.gas_price,
        'nonce': nonce
    })
    
    # Signer et envoyer la transaction
    print("Signature et envoi de la transaction...")
    signed_tx = web3.eth.account.sign_transaction(tx, PRIVATE_KEY)
    tx_hash = web3.eth.send_raw_transaction(signed_tx.rawTransaction)
    
    print(f"Transaction envoyée: {tx_hash.hex()}")
    print(f"URL Etherscan: https://sepolia.etherscan.io/tx/{tx_hash.hex()}")
    
    # Attendre la confirmation
    print("Attente de la confirmation...")
    receipt = web3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)
    
    if receipt.status == 1:
        print("\n✅ DOSSIER MÉDICAL AJOUTÉ AVEC SUCCÈS!")
        print(f"Bloc: {receipt.blockNumber}")
        print(f"Gas utilisé: {receipt.gasUsed}")
        
        # Essayer de récupérer l'ID du dossier depuis les logs
        try:
            record_added_event = contract.events.RecordAdded().process_receipt(receipt)
            if record_added_event:
                record_id = record_added_event[0]['args']['recordId'].hex()
                print(f"ID du dossier: {record_id}")
                
                # Vérifier que le dossier est bien enregistré
                print("\nVérification du dossier médical...")
                record = contract.functions.getRecord(record_id).call()
                print("Dossier récupéré avec succès:")
                print(f"Patient: {record[1]}")
                print(f"Diagnostic: {record[2]}")
                print(f"Date: {record[3]}")
        except Exception as log_error:
            print(f"⚠️ Impossible d'extraire l'ID ou de vérifier le dossier: {log_error}")
    else:
        print("❌ L'ajout du dossier médical a échoué")
        print(f"Gas utilisé: {receipt.gasUsed}")
except Exception as e:
    print(f"❌ Erreur: {e}")
    import traceback
    traceback.print_exc() 