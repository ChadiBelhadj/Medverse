#!/usr/bin/env python3
"""
Test simple de la connexion blockchain
"""
import sys

# Patch Crypto
try:
    import Cryptodome
    sys.modules['Crypto'] = sys.modules['Cryptodome']
    print("Patch Crypto OK")
except ImportError:
    print("Erreur: Cryptodome non installé")
    sys.exit(1)

# Import Web3
try:
    from web3 import Web3
    print("Import Web3 OK")
except Exception as e:
    print(f"Erreur Web3: {e}")
    sys.exit(1)

# Test de connexion basique
provider_url = "https://sepolia.infura.io/v3/617612ef4d4343b0bd31742cb608dc89"
print(f"Connexion à {provider_url}")

web3 = Web3(Web3.HTTPProvider(provider_url))
connected = web3.is_connected()
print(f"Connexion: {'Réussie' if connected else 'Échouée'}")

if connected:
    block = web3.eth.block_number
    print(f"Dernier bloc: {block}")
    print("Test réussi!") 