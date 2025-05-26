#!/usr/bin/env python3
"""
Script pour enregistrer un médecin dans le contrat MedicalRecords
"""
import sys
import json
import time
from datetime import datetime

# Appliquer le patch Crypto (critique)
try:
    import Cryptodome
    sys.modules['Crypto'] = Cryptodome
    print("Patch Crypto appliqué avec succès")
except ImportError:
    print("Erreur: Module Cryptodome non trouvé")
    print("Exécutez d'abord: pip install pycryptodome")
    sys.exit(1)

# Maintenant on peut importer web3 et les dépendances
from web3 import Web3
from web3.middleware import geth_poa_middleware
from blockchain.config import WEB3_PROVIDER_URL, CONTRACT_ADDRESS, ADMIN_PRIVATE_KEY

# Configurer les paramètres
DOCTOR_ADDRESS = "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4"  # Votre adresse
DOCTOR_NAME = "Dr. Diagnostic AI"
DOCTOR_SPECIALIZATION = "Intelligence Artificielle Médicale"
GAS_LIMIT = 200000  # Réduit pour économiser

# Fonction pour charger l'ABI du contrat
def load_abi():
    import os
    
    # Chemins possibles pour l'ABI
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
    
    print("Erreur: ABI non trouvé")
    sys.exit(1)

print("=== ENREGISTREMENT D'UN MÉDECIN ===")
print(f"Médecin: {DOCTOR_NAME} ({DOCTOR_ADDRESS})")
print(f"Spécialité: {DOCTOR_SPECIALIZATION}")

# Connexion à Ethereum
print("\nConnexion à Ethereum Sepolia...")
web3 = Web3(Web3.HTTPProvider(WEB3_PROVIDER_URL))
web3.middleware_onion.inject(geth_poa_middleware, layer=0)

if not web3.is_connected():
    print("Erreur: Impossible de se connecter à Ethereum")
    sys.exit(1)

print(f"Connexion réussie! Dernier bloc: {web3.eth.block_number}")

# Chargement du compte admin
account = web3.eth.account.from_key(ADMIN_PRIVATE_KEY)
address = account.address
print(f"Compte admin: {address}")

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

# Vérifier si le médecin est déjà enregistré
try:
    print("\nVérification si le médecin est déjà enregistré...")
    is_doctor = contract.functions.isDoctorRegistered(DOCTOR_ADDRESS).call()
    
    if is_doctor:
        print(f"✅ Le médecin {DOCTOR_ADDRESS} est déjà enregistré")
        sys.exit(0)
    else:
        print(f"Le médecin {DOCTOR_ADDRESS} n'est pas encore enregistré")
except Exception as e:
    print(f"Erreur lors de la vérification: {e}")
    print("On va essayer d'enregistrer quand même...")

# Enregistrer le médecin
print("\nEnregistrement du médecin...")
try:
    # Vérifier si le compte admin est bien le propriétaire du contrat
    owner = contract.functions.owner().call()
    if owner.lower() != address.lower():
        print(f"⚠️ ATTENTION: Le compte admin ({address}) n'est pas le propriétaire du contrat ({owner})")
        print("L'enregistrement pourrait échouer")
    
    # Obtenir un prix de gas optimal (95% du prix actuel pour s'assurer que la transaction passe)
    gas_price = int(web3.eth.gas_price * 0.95)
    
    # Construire la transaction
    nonce = web3.eth.get_transaction_count(address)
    tx = contract.functions.registerDoctor(
        DOCTOR_ADDRESS,
        DOCTOR_NAME,
        DOCTOR_SPECIALIZATION
    ).build_transaction({
        'from': address,
        'gas': GAS_LIMIT,
        'gasPrice': gas_price,
        'nonce': nonce
    })
    
    # Signer et envoyer la transaction
    signed_tx = web3.eth.account.sign_transaction(tx, ADMIN_PRIVATE_KEY)
    tx_hash = web3.eth.send_raw_transaction(signed_tx.rawTransaction)
    
    print(f"Transaction envoyée: {tx_hash.hex()}")
    print(f"URL Etherscan: https://sepolia.etherscan.io/tx/{tx_hash.hex()}")
    
    # Attendre la confirmation
    print("Attente de la confirmation (max 120 secondes)...")
    receipt = web3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)
    
    if receipt.status == 1:
        print(f"\n✅ MÉDECIN ENREGISTRÉ AVEC SUCCÈS!")
        print(f"Bloc: {receipt.blockNumber}")
        print(f"Gas utilisé: {receipt.gasUsed}")
        
        # Vérifier une dernière fois
        is_doctor = contract.functions.isDoctorRegistered(DOCTOR_ADDRESS).call()
        if is_doctor:
            print("✅ Vérification réussie: Le médecin est bien enregistré")
        else:
            print("⚠️ Étrange: La transaction a réussi mais le médecin n'apparaît pas comme enregistré")
    else:
        print("❌ L'enregistrement du médecin a échoué")
except Exception as e:
    print(f"❌ Erreur: {e}")
    import traceback
    traceback.print_exc() 