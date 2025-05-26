"""
Script pour compiler et déployer le contrat MedicalRecords sur Ethereum Sepolia
"""

import json
import os
import sys
import argparse
from pathlib import Path
from solcx import compile_standard, install_solc
from web3 import Web3
from web3.middleware import geth_poa_middleware
from dotenv import load_dotenv

# Charger les variables d'environnement
load_dotenv()

def compile_contract(contract_path):
    """
    Compile le contrat Solidity et génère l'ABI et le bytecode
    
    Args:
        contract_path (str): Chemin vers le fichier du contrat Solidity
        
    Returns:
        tuple: (abi, bytecode)
    """
    print(f"Compilation du contrat: {contract_path}")
    
    # Installer une version compatible de solc si nécessaire
    install_solc(version="0.8.17")
    
    with open(contract_path, "r") as file:
        contract_source = file.read()
    
    # Compiler le contrat
    compiled_sol = compile_standard(
        {
            "language": "Solidity",
            "sources": {
                os.path.basename(contract_path): {
                    "content": contract_source
                }
            },
            "settings": {
                "outputSelection": {
                    "*": {
                        "*": ["abi", "metadata", "evm.bytecode", "evm.sourceMap"]
                    }
                }
            }
        },
        solc_version="0.8.17"
    )
    
    # Extraire l'ABI et le bytecode
    contract_name = os.path.basename(contract_path).split(".")[0]
    abi = compiled_sol["contracts"][os.path.basename(contract_path)][contract_name]["abi"]
    bytecode = compiled_sol["contracts"][os.path.basename(contract_path)][contract_name]["evm"]["bytecode"]["object"]
    
    # Sauvegarder l'ABI dans un fichier
    contract_dir = os.path.dirname(contract_path)
    abi_path = os.path.join(contract_dir, f"{contract_name}.abi.json")
    with open(abi_path, "w") as f:
        json.dump(abi, f, indent=2)
    
    print(f"ABI sauvegardé dans {abi_path}")
    
    return abi, bytecode

def deploy_contract(abi, bytecode, provider_url, private_key):
    """
    Déploie le contrat compilé sur Ethereum
    
    Args:
        abi (list): ABI du contrat
        bytecode (str): Bytecode du contrat
        provider_url (str): URL du fournisseur Ethereum
        private_key (str): Clé privée du déployeur
        
    Returns:
        str: Adresse du contrat déployé
    """
    print("Déploiement du contrat sur Ethereum...")
    
    # Se connecter au réseau Ethereum
    w3 = Web3(Web3.HTTPProvider(provider_url))
    w3.middleware_onion.inject(geth_poa_middleware, layer=0)
    
    if not w3.is_connected():
        raise ConnectionError(f"Impossible de se connecter à Ethereum via {provider_url}")
    
    # Créer le compte à partir de la clé privée
    account = w3.eth.account.from_key(private_key)
    
    # Créer le contrat
    contract = w3.eth.contract(abi=abi, bytecode=bytecode)
    
    # Construire la transaction de déploiement
    transaction = contract.constructor().build_transaction(
        {
            "chainId": w3.eth.chain_id,
            "from": account.address,
            "nonce": w3.eth.get_transaction_count(account.address),
            "gasPrice": w3.eth.gas_price
        }
    )
    
    # Signer la transaction
    signed_txn = w3.eth.account.sign_transaction(transaction, private_key=private_key)
    
    # Envoyer la transaction
    print("Envoi de la transaction de déploiement...")
    tx_hash = w3.eth.send_raw_transaction(signed_txn.rawTransaction)
    
    # Attendre la confirmation
    print(f"Transaction envoyée: {tx_hash.hex()}")
    print("En attente de confirmation...")
    tx_receipt = w3.eth.wait_for_transaction_receipt(tx_hash)
    
    # Obtenir l'adresse du contrat
    contract_address = tx_receipt.contractAddress
    
    print(f"Contrat déployé avec succès à l'adresse: {contract_address}")
    
    # Sauvegarder les informations de déploiement
    deployment_info = {
        "contract_address": contract_address,
        "transaction_hash": tx_hash.hex(),
        "deployer_address": account.address,
        "block_number": tx_receipt.blockNumber,
        "chain_id": w3.eth.chain_id,
        "provider_url": provider_url
    }
    
    with open("deployment_info.json", "w") as f:
        json.dump(deployment_info, f, indent=2)
    
    print("Informations de déploiement sauvegardées dans deployment_info.json")
    
    return contract_address

def main():
    """
    Fonction principale pour compiler et déployer le contrat
    """
    parser = argparse.ArgumentParser(description="Compile et déploie le contrat MedicalRecords")
    parser.add_argument("--contract", default="../contracts/MedicalRecords.sol", help="Chemin du fichier de contrat")
    parser.add_argument("--provider", help="URL du fournisseur Ethereum")
    parser.add_argument("--key", help="Clé privée pour le déploiement")
    
    args = parser.parse_args()
    
    # Utiliser les arguments ou les variables d'environnement
    contract_path = args.contract
    provider_url = args.provider or os.getenv("WEB3_PROVIDER_URL")
    private_key = args.key or os.getenv("WEB3_PRIVATE_KEY")
    
    if not provider_url:
        sys.exit("Erreur: URL du fournisseur Ethereum manquante. Utilisez --provider ou définissez WEB3_PROVIDER_URL")
    
    if not private_key:
        sys.exit("Erreur: Clé privée manquante. Utilisez --key ou définissez WEB3_PRIVATE_KEY")
    
    try:
        # S'assurer que le chemin du contrat est correct
        contract_path = Path(contract_path).resolve()
        if not contract_path.exists():
            sys.exit(f"Erreur: Le fichier de contrat n'existe pas: {contract_path}")
        
        # Compiler le contrat
        abi, bytecode = compile_contract(str(contract_path))
        
        # Déployer le contrat
        contract_address = deploy_contract(abi, bytecode, provider_url, private_key)
        
        print("\nDéploiement réussi!")
        print(f"Adresse du contrat: {contract_address}")
        print(f"Assurez-vous de mettre à jour la variable CONTRACT_ADDRESS dans votre fichier .env ou blockchain/config.py")
    
    except Exception as e:
        print(f"Erreur lors du déploiement: {e}")
        sys.exit(1)

if __name__ == "__main__":
    main() 