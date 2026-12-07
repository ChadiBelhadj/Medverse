#!/usr/bin/env python3
"""
Script pour afficher la configuration blockchain chargée depuis config.py
"""
import sys
from pathlib import Path

# Ajouter le répertoire parent au chemin de recherche des modules
sys.path.append(str(Path(__file__).parent.parent))

# Importer les configurations
try:
    from blockchain.config import (
        WEB3_PROVIDER_URL, 
        CONTRACT_ADDRESS, 
        ADMIN_PRIVATE_KEY, 
        GAS_LIMIT,
        SEPOLIA_CONFIG
    )
    
    print("\n===== CONFIGURATION BLOCKCHAIN DEPUIS CONFIG.PY =====\n")
    print(f"Provider URL: {WEB3_PROVIDER_URL}")
    print(f"Adresse du contrat: {CONTRACT_ADDRESS}")
    print(f"Clé privée configurée: {'Oui' if ADMIN_PRIVATE_KEY else 'Non'}")
    if ADMIN_PRIVATE_KEY:
        print(f"4 premiers caractères clé privée: {ADMIN_PRIVATE_KEY[:4]}...")
    print(f"Limite de gas: {GAS_LIMIT}")
    print(f"Chain ID Sepolia: {SEPOLIA_CONFIG['CHAIN_ID']}")
    print(f"Block Explorer: {SEPOLIA_CONFIG['BLOCK_EXPLORER']}")
    
    print("\n===== VÉRIFICATION ABI =====\n")
    
    abi_path = Path(__file__).parent.parent / "contracts" / "MedicalRecords.abi.json"
    print(f"Chemin du fichier ABI: {abi_path}")
    print(f"Le fichier ABI existe: {'Oui' if abi_path.exists() else 'Non'}")
    
    if abi_path.exists():
        import json
        with open(abi_path, "r") as f:
            abi = json.load(f)
        print(f"Nombre d'entrées dans l'ABI: {len(abi)}")
        
        # Vérifier que l'ABI contient les fonctions essentielles
        function_names = [item['name'] for item in abi if item.get('type') == 'function']
        event_names = [item['name'] for item in abi if item.get('type') == 'event']
        
        print(f"Fonctions dans l'ABI: {', '.join(function_names)}")
        print(f"Événements dans l'ABI: {', '.join(event_names)}")
        
        essential_functions = ['addRecord', 'getRecord', 'getPatientRecords']
        missing_functions = [f for f in essential_functions if f not in function_names]
        
        if missing_functions:
            print(f"⚠️ Fonctions essentielles manquantes: {', '.join(missing_functions)}")
        else:
            print("✅ Toutes les fonctions essentielles sont présentes dans l'ABI")
            
except ImportError as e:
    print(f"ERREUR: Impossible d'importer les configurations: {e}")
except Exception as e:
    print(f"ERREUR: {e}") 