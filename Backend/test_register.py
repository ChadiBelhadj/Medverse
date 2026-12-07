#!/usr/bin/env python3
"""
Test simplifié pour l'enregistrement d'un patient et l'ajout d'un dossier médical
"""
import sys
import json
import time
from datetime import datetime
from pathlib import Path
from web3 import Web3
from web3.middleware import geth_poa_middleware

# Appliquer le patch Crypto
try:
    import Cryptodome
    sys.modules['Crypto'] = sys.modules['Cryptodome']
    print("Patch Crypto appliqué")
except ImportError:
    print("Erreur: Cryptodome non installé")
    sys.exit(1)

# Importer les variables de configuration directement (évite les erreurs d'importation)
# URL du provider Sepolia
PROVIDER_URL = "https://sepolia.infura.io/v3/617612ef4d4343b0bd31742cb608dc89"
# Adresse du contrat
CONTRACT_ADDRESS = "0xcca2CF77A280FCb5B3E7De66db15e6f01C75779e"
# Clé privée admin
PRIVATE_KEY = "0de405ddcd7ae0dcdb38e495e2f70f050619519737c9f263b365bcb4056ab709"
# Limite de gas
GAS_LIMIT = 300000

# Chemin vers le fichier ABI
abi_path = Path(__file__).parent / "contracts" / "MedicalRecords.abi.json"
if not abi_path.exists():
    print(f"Erreur: ABI non trouvé à {abi_path}")
    abi_path = Path(__file__).parent / "blockchain" / "MedicalRecords.abi.json"
    if not abi_path.exists():
        print("Erreur: Impossible de trouver le fichier ABI")
        sys.exit(1)

# Charger l'ABI
with open(abi_path, "r") as f:
    CONTRACT_ABI = json.load(f)

print(f"ABI chargé avec {len(CONTRACT_ABI)} entrées")

# Se connecter à Ethereum
print(f"Connexion à Ethereum Sepolia via {PROVIDER_URL}")
web3 = Web3(Web3.HTTPProvider(PROVIDER_URL))
web3.middleware_onion.inject(geth_poa_middleware, layer=0)

if not web3.is_connected():
    print("Erreur: Impossible de se connecter à Ethereum")
    sys.exit(1)

print("Connexion établie!")
print(f"Dernier bloc: {web3.eth.block_number}")

# Charger le compte
account = web3.eth.account.from_key(PRIVATE_KEY)
address = account.address
print(f"Compte: {address}")

# Vérifier le solde
balance = web3.eth.get_balance(address)
balance_eth = Web3.from_wei(balance, 'ether')
print(f"Solde: {balance_eth} ETH")

# Charger le contrat
contract = web3.eth.contract(address=CONTRACT_ADDRESS, abi=CONTRACT_ABI)
print(f"Contrat chargé à l'adresse {CONTRACT_ADDRESS}")

# Enregistrer le patient (utiliser notre propre adresse)
print("\n===== ENREGISTREMENT DU PATIENT =====")
patient_name = "Patient Test Script"

try:
    # Vérifier si le patient existe déjà (via une fonction de lecture)
    # Note: Ceci est une simple vérification et peut ne pas exister dans votre contrat
    # patient_exists = False
    # try:
    #     # Si le contrat a une fonction pour vérifier l'existence d'un patient
    #     patient_exists = contract.functions.patientExists(address).call()
    # except:
    #     pass
    
    # if patient_exists:
    #     print(f"Le patient {address} existe déjà dans le contrat")
    # else:
    print(f"Enregistrement du patient {patient_name} avec l'adresse {address}")
    
    # Construire la transaction
    nonce = web3.eth.get_transaction_count(address)
    tx = contract.functions.registerPatient(
        address,  # Utiliser notre propre adresse comme patient
        patient_name
    ).build_transaction({
        'from': address,
        'gas': GAS_LIMIT,
        'gasPrice': web3.eth.gas_price,
        'nonce': nonce
    })
    
    # Signer et envoyer la transaction
    signed_tx = web3.eth.account.sign_transaction(tx, PRIVATE_KEY)
    tx_hash = web3.eth.send_raw_transaction(signed_tx.rawTransaction)
    
    print(f"Transaction envoyée: {tx_hash.hex()}")
    print(f"URL Etherscan: https://sepolia.etherscan.io/tx/{tx_hash.hex()}")
    
    # Attendre la confirmation
    receipt = web3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)
    if receipt.status == 1:
        print("✅ Patient enregistré avec succès!")
    else:
        print("❌ L'enregistrement du patient a échoué")
        print(f"Gas utilisé: {receipt.gasUsed}")
except Exception as e:
    print(f"Erreur lors de l'enregistrement du patient: {e}")

# Ajouter un dossier médical
print("\n===== AJOUT D'UN DOSSIER MÉDICAL =====")
try:
    # Préparer les données du dossier
    diagnosis = "Diagnostic de test avec adresse réelle"
    date = datetime.now().strftime("%Y-%m-%d")
    additional_data = json.dumps({
        "test_id": "TEST-REAL-ADDR",
        "timestamp": int(time.time())
    })
    
    print(f"Ajout d'un dossier pour {patient_name} ({address})")
    print(f"Diagnostic: {diagnosis}")
    print(f"Date: {date}")
    
    # Construire la transaction
    nonce = web3.eth.get_transaction_count(address)
    tx = contract.functions.addRecord(
        address,  # Utiliser notre propre adresse comme patient
        patient_name,
        diagnosis,
        date,
        additional_data
    ).build_transaction({
        'from': address,
        'gas': GAS_LIMIT,
        'gasPrice': web3.eth.gas_price,
        'nonce': nonce
    })
    
    # Signer et envoyer la transaction
    signed_tx = web3.eth.account.sign_transaction(tx, PRIVATE_KEY)
    tx_hash = web3.eth.send_raw_transaction(signed_tx.rawTransaction)
    
    print(f"Transaction envoyée: {tx_hash.hex()}")
    print(f"URL Etherscan: https://sepolia.etherscan.io/tx/{tx_hash.hex()}")
    
    # Attendre la confirmation
    receipt = web3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)
    if receipt.status == 1:
        print("✅ Dossier médical ajouté avec succès!")
        print(f"Gas utilisé: {receipt.gasUsed}")
        
        # Essayer d'extraire l'ID du dossier depuis les logs d'événements
        try:
            record_added_event = contract.events.RecordAdded().process_receipt(receipt)
            if record_added_event:
                record_id = record_added_event[0]['args']['recordId'].hex()
                print(f"ID du dossier: {record_id}")
        except Exception as log_error:
            print(f"Impossible d'extraire l'ID du dossier: {log_error}")
    else:
        print("❌ L'ajout du dossier médical a échoué")
        print(f"Gas utilisé: {receipt.gasUsed}")
except Exception as e:
    print(f"Erreur lors de l'ajout du dossier médical: {e}") 