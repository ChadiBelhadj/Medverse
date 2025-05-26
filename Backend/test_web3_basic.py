#!/usr/bin/env python3
"""
Test très basique de Web3, sans utiliser de fonctionnalités avancées comme eth_account
qui nécessitent Crypto
"""
import sys
from web3 import Web3

# URL du provider Ethereum Sepolia
provider_url = "https://sepolia.infura.io/v3/617612ef4d4343b0bd31742cb608dc89"
print(f"Connexion à Ethereum Sepolia: {provider_url}")

# Créer l'instance Web3
web3 = Web3(Web3.HTTPProvider(provider_url))

# Vérifier la connexion
connected = web3.is_connected()
print(f"Connexion au réseau: {'✅ Réussie' if connected else '❌ Échouée'}")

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
    
    # Adresse du contrat de notre application
    contract_address = "0xcca2CF77A280FCb5B3E7De66db15e6f01C75779e"
    print(f"Adresse du contrat: {contract_address}")
    
    # Vérifier si l'adresse du contrat est valide
    if web3.is_address(contract_address):
        print(f"L'adresse du contrat est valide ✅")
        
        # Obtenir le code du contrat pour vérifier s'il existe
        contract_code = web3.eth.get_code(contract_address)
        if contract_code and contract_code != "0x":
            print(f"Le contrat existe à cette adresse ✅")
            print(f"Taille du bytecode: {len(contract_code)} octets")
        else:
            print(f"Aucun contrat trouvé à cette adresse ❌")
    else:
        print(f"L'adresse du contrat n'est pas valide ❌")
    
    print("\nTest des fonctionnalités Web3 basiques réussi! ✅")
else:
    print("\nLa connexion au réseau Ethereum a échoué ❌")
    sys.exit(1) 