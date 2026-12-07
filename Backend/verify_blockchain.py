#!/usr/bin/env python3
"""
Script simplifié pour vérifier la configuration blockchain
"""
import sys
import json
from pathlib import Path

# Appliquer le patch pour Crypto (version simplifiée)
try:
    import Cryptodome
    try:
        import Crypto
    except ImportError:
        sys.modules['Crypto'] = sys.modules['Cryptodome']
        print("Patch Crypto appliqué")
except ImportError:
    print("Erreur: Cryptodome non installé")
    sys.exit(1)

# Après avoir appliqué le patch, on peut importer web3
try:
    from web3 import Web3
    from web3.middleware import geth_poa_middleware
    print("Web3 importé avec succès ✅")
except Exception as e:
    print(f"Erreur d'import Web3: {e}")
    sys.exit(1)

# Importer les configurations
try:
    # Ajouter le répertoire parent au chemin de recherche des modules
    sys.path.append(str(Path(__file__).parent))
    
    from blockchain.config import (
        WEB3_PROVIDER_URL, 
        CONTRACT_ADDRESS, 
        ADMIN_PRIVATE_KEY, 
        GAS_LIMIT
    )
    print("Configuration importée avec succès ✅")
except Exception as e:
    print(f"Erreur d'import de configuration: {e}")
    sys.exit(1)

# Afficher la configuration
print("\n===== CONFIGURATION BLOCKCHAIN =====")
print(f"URL Provider: {WEB3_PROVIDER_URL}")
print(f"Adresse contrat: {CONTRACT_ADDRESS}")
print(f"Clé privée configurée: {'Oui' if ADMIN_PRIVATE_KEY else 'Non'}")
print(f"Limite de gas: {GAS_LIMIT}")

# Tester la connexion
print("\n===== TEST DE CONNEXION =====")
try:
    web3 = Web3(Web3.HTTPProvider(WEB3_PROVIDER_URL))
    web3.middleware_onion.inject(geth_poa_middleware, layer=0)
    
    connected = web3.is_connected()
    print(f"Connexion au réseau: {'✅ Réussie' if connected else '❌ Échouée'}")
    
    if connected:
        chain_id = web3.eth.chain_id
        block_number = web3.eth.block_number
        print(f"Chain ID: {chain_id}")
        print(f"Dernier bloc: {block_number}")
        
        # Vérifier le compte
        try:
            account = web3.eth.account.from_key(ADMIN_PRIVATE_KEY)
            address = account.address
            print(f"Adresse du compte: {address}")
            
            balance = web3.eth.get_balance(address)
            balance_eth = Web3.from_wei(balance, 'ether')
            print(f"Solde: {balance_eth} ETH")
            
            print("\nConfiguration blockchain vérifiée avec succès ✅")
        except Exception as account_error:
            print(f"Erreur avec le compte: {account_error}")
    
except Exception as e:
    print(f"Erreur de connexion: {e}")

# Vérifier l'ABI
print("\n===== VÉRIFICATION ABI =====")
try:
    abi_path = Path(__file__).parent / "contracts" / "MedicalRecords.abi.json"
    print(f"Chemin ABI: {abi_path}")
    print(f"Fichier ABI existe: {'Oui' if abi_path.exists() else 'Non'}")
    
    if abi_path.exists():
        with open(abi_path, "r") as f:
            abi = json.load(f)
        print(f"ABI chargé avec {len(abi)} entrées ✅")
except Exception as e:
    print(f"Erreur lors de la vérification de l'ABI: {e}") 