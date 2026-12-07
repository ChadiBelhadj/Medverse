#!/usr/bin/env python3
"""
Script simplifié pour enregistrer un médecin dans le contrat MedicalRecords
"""
import sys
import json
import os

# Appliquer le patch Crypto d'abord
try:
    # Supprimer le fichier Crypto corrompu s'il existe
    crypto_path = os.path.join(sys.prefix, "Lib", "site-packages", "Crypto", "__init__.py")
    if os.path.exists(crypto_path):
        print(f"Suppression du fichier Crypto corrompu: {crypto_path}")
        os.remove(crypto_path)
        print("Fichier supprimé")
    
    import Cryptodome
    sys.modules['Crypto'] = Cryptodome
    print("Patch Crypto appliqué avec succès")
except Exception as e:
    print(f"Erreur lors de l'application du patch: {e}")
    sys.exit(1)

# Maintenant on peut importer web3
try:
    from web3 import Web3
    from web3.middleware import geth_poa_middleware
    print("Module web3 importé avec succès")
except Exception as e:
    print(f"Erreur d'importation de web3: {e}")
    sys.exit(1)

# Configuration
PROVIDER_URL = "https://sepolia.infura.io/v3/617612ef4d4343b0bd31742cb608dc89"
CONTRACT_ADDRESS = "0xcca2CF77A280FCb5B3E7De66db15e6f01C75779e"
PRIVATE_KEY = "0de405ddcd7ae0dcdb38e495e2f70f050619519737c9f263b365bcb4056ab709"
DOCTOR_ADDRESS = "0xac5Cdd914Fa9968E5966ae768D7DFC7F1aA3DFD4"
DOCTOR_NAME = "Dr. AI Medical"
DOCTOR_SPECIALIZATION = "AI Diagnostics"
GAS_LIMIT = 150000  # Très réduit pour économiser

# Fonction pour charger l'ABI du contrat
def load_abi():
    # Rechercher l'ABI dans le répertoire courant et ses sous-répertoires
    for root, dirs, files in os.walk('.'):
        if 'MedicalRecords.abi.json' in files:
            abi_path = os.path.join(root, 'MedicalRecords.abi.json')
            print(f"ABI trouvé à: {abi_path}")
            with open(abi_path, "r") as f:
                return json.load(f)
    
    print("Erreur: ABI non trouvé")
    sys.exit(1)

print("\n=== ENREGISTREMENT DU MÉDECIN ===")
print(f"Adresse du médecin: {DOCTOR_ADDRESS}")

# Connexion à Ethereum
print("Connexion à Ethereum...")
web3 = Web3(Web3.HTTPProvider(PROVIDER_URL))
web3.middleware_onion.inject(geth_poa_middleware, layer=0)

if not web3.is_connected():
    print("Erreur: Impossible de se connecter à Ethereum")
    sys.exit(1)

print(f"Connexion réussie! Dernier bloc: {web3.eth.block_number}")

# Charger le compte admin
account = web3.eth.account.from_key(PRIVATE_KEY)
admin_address = account.address
print(f"Compte admin: {admin_address}")

balance = web3.eth.get_balance(admin_address)
balance_eth = web3.from_wei(balance, 'ether')
print(f"Solde admin: {balance_eth} ETH")

# Charger le contrat
abi = load_abi()
contract = web3.eth.contract(address=CONTRACT_ADDRESS, abi=abi)
print(f"Contrat chargé à l'adresse {CONTRACT_ADDRESS}")

# Vérifier le propriétaire du contrat
try:
    owner = contract.functions.owner().call()
    print(f"Propriétaire du contrat: {owner}")
    
    if owner.lower() != admin_address.lower():
        print(f"ATTENTION: Le compte admin ({admin_address}) n'est pas le propriétaire du contrat ({owner})")
except Exception as e:
    print(f"Erreur lors de la vérification du propriétaire: {e}")

# Enregistrer le médecin
try:
    # Prix de gas minimal mais suffisant
    gas_price = int(web3.eth.gas_price * 0.8)
    print(f"Prix du gas: {web3.from_wei(gas_price, 'gwei')} gwei")
    
    nonce = web3.eth.get_transaction_count(admin_address)
    print(f"Nonce: {nonce}")
    
    tx = contract.functions.registerDoctor(
        DOCTOR_ADDRESS,
        DOCTOR_NAME,
        DOCTOR_SPECIALIZATION
    ).build_transaction({
        'from': admin_address,
        'gas': GAS_LIMIT,
        'gasPrice': gas_price,
        'nonce': nonce
    })
    
    print("Transaction construite, signature en cours...")
    signed_tx = web3.eth.account.sign_transaction(tx, PRIVATE_KEY)
    
    print("Envoi de la transaction...")
    tx_hash = web3.eth.send_raw_transaction(signed_tx.rawTransaction)
    tx_hash_hex = tx_hash.hex()
    print(f"Transaction envoyée: {tx_hash_hex}")
    print(f"URL Etherscan: https://sepolia.etherscan.io/tx/{tx_hash_hex}")
    
    print("Attente de la confirmation (max 60 secondes)...")
    receipt = web3.eth.wait_for_transaction_receipt(tx_hash, timeout=60)
    
    if receipt.status == 1:
        print(f"\n✅ MÉDECIN ENREGISTRÉ AVEC SUCCÈS!")
        print(f"Gas utilisé: {receipt.gasUsed}")
    else:
        print(f"\n❌ ÉCHEC DE L'ENREGISTREMENT DU MÉDECIN")
        print(f"Gas utilisé: {receipt.gasUsed}")
except Exception as e:
    print(f"Erreur: {e}") 