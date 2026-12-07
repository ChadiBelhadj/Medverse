#!/usr/bin/env python3
"""
Script minimal pour tester la connexion à la blockchain Ethereum (Sepolia)
"""
import sys
from pathlib import Path
from web3 import Web3, HTTPProvider
from web3.middleware import geth_poa_middleware

# Ajouter le répertoire parent au chemin de recherche des modules
sys.path.append(str(Path(__file__).parent.parent))

# Importer directement depuis config.py
from blockchain.config import WEB3_PROVIDER_URL, CONTRACT_ADDRESS, ADMIN_PRIVATE_KEY, GAS_LIMIT, SEPOLIA_CONFIG

def test_connection():
    """Teste la connexion à Ethereum Sepolia"""
    print("\n===== TEST DE CONNEXION ETHEREUM SEPOLIA =====\n")
    
    # Utiliser l'URL du provider depuis config.py
    provider_url = WEB3_PROVIDER_URL
    
    print(f"URL Provider: {provider_url}")
    print(f"Adresse du contrat: {CONTRACT_ADDRESS}")
    print(f"Chain ID: {SEPOLIA_CONFIG['CHAIN_ID']}")
    print("Tentative de connexion...")
    
    try:
        # Créer l'instance Web3
        web3 = Web3(HTTPProvider(provider_url))
        
        # Ajouter le middleware PoA pour Sepolia
        web3.middleware_onion.inject(geth_poa_middleware, layer=0)
        
        # Vérifier la connexion
        connected = web3.is_connected()
        print(f"Connexion: {'✅ Réussie' if connected else '❌ Échouée'}")
        
        # Si connecté, obtenir des informations supplémentaires
        if connected:
            # Récupérer le numéro de bloc
            block_number = web3.eth.block_number
            print(f"Numéro du dernier bloc: {block_number}")
            
            # Récupérer les informations du dernier bloc
            latest_block = web3.eth.get_block('latest')
            print(f"Timestamp du dernier bloc: {latest_block.timestamp}")
            print(f"Nombre de transactions: {len(latest_block.transactions)}")
            
            # Récupérer le prix du gaz
            gas_price = web3.eth.gas_price
            gas_price_gwei = web3.from_wei(gas_price, 'gwei')
            print(f"Prix du gaz actuel: {gas_price_gwei} gwei")
            
            # Tester la validité de la clé privée
            try:
                account = web3.eth.account.from_key(ADMIN_PRIVATE_KEY)
                address = account.address
                print(f"Adresse du compte: {address}")
                
                # Vérifier le solde
                balance = web3.eth.get_balance(address)
                balance_eth = web3.from_wei(balance, 'ether')
                print(f"Solde du compte: {balance_eth} ETH")
                
                if balance == 0:
                    print("⚠️ ATTENTION: Le compte n'a pas de fonds pour les transactions!")
            except Exception as key_error:
                print(f"❌ Erreur avec la clé privée: {key_error}")
            
            print("\n✅ Connexion à Ethereum Sepolia réussie!")
        else:
            print("\n❌ Échec de la connexion à Ethereum Sepolia.")
            
    except Exception as e:
        print(f"\n❌ Erreur lors de la connexion: {e}")
        
if __name__ == "__main__":
    test_connection() 