import json
import os
from web3 import Web3
from web3.middleware import geth_poa_middleware
from dotenv import load_dotenv
from pathlib import Path
import logging

# Importer les configurations depuis config.py
from .config import WEB3_PROVIDER_URL, CONTRACT_ADDRESS, ADMIN_PRIVATE_KEY, GAS_LIMIT

# Configurer le logger
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("blockchain")

# Charger les variables d'environnement (pour la compatibilité arrière)
load_dotenv()
print("Configuration blockchain chargée depuis config.py")

class MedicalRecordsContract:
    """
    Classe pour interagir avec le smart contract MedicalRecords sur Ethereum
    """
    
    def __init__(self):
        """
        Initialise la connexion à la blockchain et charge le contrat
        """
        print("Initialisation de MedicalRecordsContract...")
        
        # Utiliser les valeurs de config.py au lieu des variables d'environnement
        self.provider_url = WEB3_PROVIDER_URL
        self.private_key = ADMIN_PRIVATE_KEY
        self.contract_address = CONTRACT_ADDRESS
        
        print(f"URL du provider: {self.provider_url}")
        print(f"Adresse du contrat: {self.contract_address}")
        # Ne jamais afficher la clé privée en production!
        print(f"Clé privée configurée: {'Oui' if self.private_key else 'Non'}")
        
        # Se connecter au réseau Ethereum
        print("Connexion au réseau Ethereum...")
        self.web3 = Web3(Web3.HTTPProvider(self.provider_url))
        
        # Ajouter le middleware pour les réseaux PoA comme Sepolia
        self.web3.middleware_onion.inject(geth_poa_middleware, layer=0)
        
        # Vérifier la connexion
        connected = self.web3.is_connected()
        print(f"Connexion au réseau Ethereum: {'Réussie' if connected else 'Échouée'}")
        
        if not connected:
            print("ERREUR: Impossible de se connecter au réseau Ethereum")
            raise ConnectionError("Impossible de se connecter au réseau Ethereum")
        
        # Afficher des informations sur le réseau
        try:
            chain_id = self.web3.eth.chain_id
            block_number = self.web3.eth.block_number
            print(f"Connecté au réseau: Chain ID={chain_id}, Dernier bloc={block_number}")
        except Exception as e:
            print(f"Erreur lors de la récupération des informations réseau: {e}")
        
        # Charger l'ABI du contrat (l'interface du contrat)
        contract_dir = Path(__file__).parent.parent / "contracts"
        abi_path = contract_dir / "MedicalRecords.abi.json"
        print(f"Chargement de l'ABI depuis: {abi_path}")
        
        if not abi_path.exists():
            print(f"ERREUR: Fichier ABI non trouvé à {abi_path}")
            raise FileNotFoundError(f"Fichier ABI non trouvé à {abi_path}")
        
        try:
            with open(abi_path, "r") as f:
                self.contract_abi = json.load(f)
            print(f"ABI chargé avec succès: {len(self.contract_abi)} fonctions/événements")
        except Exception as e:
            print(f"ERREUR: Impossible de charger l'ABI: {e}")
            raise
        
        # Charger le contrat
        print(f"Chargement du contrat à l'adresse: {self.contract_address}")
        try:
            self.contract = self.web3.eth.contract(
                address=self.contract_address,
                abi=self.contract_abi
            )
            print("Contrat chargé avec succès")
        except Exception as e:
            print(f"ERREUR: Impossible de charger le contrat: {e}")
            raise
        
        # Préparer le compte pour les transactions
        print("Préparation du compte utilisateur...")
        try:
            self.account = self.web3.eth.account.from_key(self.private_key)
            self.address = self.account.address
            print(f"Compte utilisateur: {self.address}")
            
            # Vérifier le solde
            balance = self.web3.eth.get_balance(self.address)
            balance_eth = self.web3.from_wei(balance, 'ether')
            print(f"Solde du compte: {balance_eth} ETH")
            
            if balance == 0:
                print("AVERTISSEMENT: Le compte n'a pas de fonds pour payer les frais de gas!")
        except Exception as e:
            print(f"ERREUR: Problème avec le compte utilisateur: {e}")
            raise
    
    def add_medical_record(self, patient_address, patient_name, diagnosis, date, additional_data=""):
        """
        Ajoute un nouveau dossier médical sur la blockchain
        
        Args:
            patient_address (str): Adresse Ethereum du patient
            patient_name (str): Nom du patient
            diagnosis (str): Diagnostic médical
            date (str): Date de la consultation (format YYYY-MM-DD)
            additional_data (str): Données supplémentaires en format JSON
            
        Returns:
            str: L'ID du dossier créé
        """
        print(f"\n==== AJOUT DOSSIER MÉDICAL ====")
        print(f"Patient: {patient_name} ({patient_address})")
        print(f"Diagnostic: {diagnosis}")
        print(f"Date: {date}")
        
        # Validations des adresses
        if not self.web3.is_address(patient_address):
            print(f"ERREUR: Adresse patient invalide: {patient_address}")
            return None
            
        if not self.web3.is_address(self.address):
            print(f"ERREUR: Adresse compte invalide: {self.address}")
            return None
            
        # Vérifier le solde avant la transaction
        try:
            balance = self.web3.eth.get_balance(self.address)
            balance_eth = self.web3.from_wei(balance, 'ether')
            print(f"Solde avant transaction: {balance_eth} ETH")
            
            if balance == 0:
                print("ERREUR: Pas assez de fonds pour la transaction!")
                return None
        except Exception as e:
            print(f"ERREUR lors de la vérification du solde: {e}")
            return None
        
        # Construire la transaction
        print("Construction de la transaction...")
        try:
            nonce = self.web3.eth.get_transaction_count(self.address)
            gas_price = self.web3.eth.gas_price
            
            print(f"Compte émetteur: {self.address}")
            print(f"Nonce: {nonce}")
            print(f"Prix du gas: {self.web3.from_wei(gas_price, 'gwei')} gwei")
            
            tx = self.contract.functions.addRecord(
                patient_address,
                patient_name,
                diagnosis,
                date,
                additional_data
            ).build_transaction({
                'from': self.address,
                'nonce': nonce,
                'gas': GAS_LIMIT,  # Utiliser la valeur depuis config.py
                'gasPrice': gas_price
            })
            
            print("Transaction construite avec succès")
        except Exception as e:
            print(f"ERREUR lors de la construction de la transaction: {e}")
            import traceback
            print(traceback.format_exc())
            return None
        
        # Signer et envoyer la transaction
        print("Signature de la transaction...")
        try:
            signed_tx = self.web3.eth.account.sign_transaction(tx, self.private_key)
            print("Transaction signée avec succès")
            
            print("Envoi de la transaction...")
            tx_hash = self.web3.eth.send_raw_transaction(signed_tx.rawTransaction)
            print(f"Transaction envoyée avec hash: {tx_hash.hex()}")
            print(f"URL Sepolia Etherscan: https://sepolia.etherscan.io/tx/{tx_hash.hex()}")
        except Exception as e:
            print(f"ERREUR lors de l'envoi de la transaction: {e}")
            import traceback
            print(traceback.format_exc())
            return None
        
        # Attendre la confirmation
        try:
            print("Attente de la confirmation de la transaction...")
            receipt = self.web3.eth.wait_for_transaction_receipt(tx_hash, timeout=120)
            
            print(f"Transaction confirmée dans le bloc {receipt.blockNumber}")
            print(f"Statut: {'Réussie' if receipt.status == 1 else 'Échouée'}")
            print(f"Gas utilisé: {receipt.gasUsed}")
            
            if receipt.status != 1:
                print("ERREUR: La transaction a échoué!")
                return None
        except Exception as e:
            print(f"ERREUR lors de l'attente de la confirmation: {e}")
            return None
        
        # Extraire l'ID du dossier depuis les logs d'événements
        try:
            print("Extraction de l'ID du dossier depuis les logs...")
            record_added_event = self.contract.events.RecordAdded().process_receipt(receipt)
            
            if not record_added_event:
                print("ERREUR: Aucun événement RecordAdded trouvé dans les logs")
                return None
                
            record_id = record_added_event[0]['args']['recordId'].hex()
            print(f"ID du dossier créé: {record_id}")
            return record_id
        except Exception as e:
            print(f"ERREUR lors de l'extraction de l'ID du dossier: {e}")
            return None
    
    def register_doctor(self, doctor_address, name, specialization):
        """
        Enregistre un nouveau médecin dans le système
        
        Args:
            doctor_address (str): Adresse Ethereum du médecin
            name (str): Nom du médecin
            specialization (str): Spécialisation du médecin
            
        Returns:
            bool: True si l'enregistrement a réussi
        """
        # Vérifier que l'appelant est le propriétaire du contrat
        if self.address.lower() != self.contract.functions.owner().call().lower():
            raise PermissionError("Seul le propriétaire du contrat peut enregistrer un médecin")
        
        tx = self.contract.functions.registerDoctor(
            doctor_address,
            name,
            specialization
        ).build_transaction({
            'from': self.address,
            'nonce': self.web3.eth.get_transaction_count(self.address),
            'gas': GAS_LIMIT,
            'gasPrice': self.web3.eth.gas_price
        })
        
        signed_tx = self.web3.eth.account.sign_transaction(tx, self.private_key)
        tx_hash = self.web3.eth.send_raw_transaction(signed_tx.rawTransaction)
        
        receipt = self.web3.eth.wait_for_transaction_receipt(tx_hash)
        return receipt.status == 1
    
    def register_patient(self, patient_address, name):
        """
        Enregistre un nouveau patient dans le système
        
        Args:
            patient_address (str): Adresse Ethereum du patient
            name (str): Nom du patient
            
        Returns:
            bool: True si l'enregistrement a réussi
        """
        # Vérifier que l'appelant est le propriétaire du contrat
        if self.address.lower() != self.contract.functions.owner().call().lower():
            raise PermissionError("Seul le propriétaire du contrat peut enregistrer un patient")
        
        tx = self.contract.functions.registerPatient(
            patient_address,
            name
        ).build_transaction({
            'from': self.address,
            'nonce': self.web3.eth.get_transaction_count(self.address),
            'gas': GAS_LIMIT,
            'gasPrice': self.web3.eth.gas_price
        })
        
        signed_tx = self.web3.eth.account.sign_transaction(tx, self.private_key)
        tx_hash = self.web3.eth.send_raw_transaction(signed_tx.rawTransaction)
        
        receipt = self.web3.eth.wait_for_transaction_receipt(tx_hash)
        return receipt.status == 1
    
    def update_consent(self, patient_private_key, doctor_address, has_consent):
        """
        Met à jour le consentement du patient pour un médecin spécifique
        
        Args:
            patient_private_key (str): Clé privée du patient
            doctor_address (str): Adresse Ethereum du médecin
            has_consent (bool): True pour donner le consentement, False pour le retirer
            
        Returns:
            bool: True si la mise à jour a réussi
        """
        # Créer un compte temporaire pour le patient
        patient_account = self.web3.eth.account.from_key(patient_private_key)
        patient_address = patient_account.address
        
        tx = self.contract.functions.updateConsent(
            doctor_address,
            has_consent
        ).build_transaction({
            'from': patient_address,
            'nonce': self.web3.eth.get_transaction_count(patient_address),
            'gas': GAS_LIMIT,
            'gasPrice': self.web3.eth.gas_price
        })
        
        signed_tx = self.web3.eth.account.sign_transaction(tx, patient_private_key)
        tx_hash = self.web3.eth.send_raw_transaction(signed_tx.rawTransaction)
        
        receipt = self.web3.eth.wait_for_transaction_receipt(tx_hash)
        return receipt.status == 1
    
    def get_record(self, record_id):
        """
        Récupère les informations d'un dossier médical
        
        Args:
            record_id (str): L'ID du dossier à récupérer
            
        Returns:
            dict: Les informations du dossier
        """
        # Convertir la chaîne hexadécimale en bytes32
        record_id_bytes = bytes.fromhex(record_id.replace("0x", ""))
        
        # Appeler la fonction view du contrat
        record_data = self.contract.functions.getRecord(record_id_bytes).call({'from': self.address})
        
        # Convertir les données en dictionnaire
        record = {
            'patientName': record_data[0],
            'diagnosis': record_data[1],
            'date': record_data[2],
            'additionalData': record_data[3],
            'doctorAddress': record_data[4],
            'timestamp': record_data[5],
            'patientConsent': record_data[6]
        }
        
        return record
    
    def get_patient_records(self, patient_address):
        """
        Récupère tous les dossiers d'un patient
        
        Args:
            patient_address (str): Adresse Ethereum du patient
            
        Returns:
            list: Liste des IDs de dossiers
        """
        record_ids = self.contract.functions.getPatientRecords(patient_address).call({'from': self.address})
        # Convertir les bytes32 en chaînes hexadécimales
        return [record_id.hex() for record_id in record_ids]
    
    def check_doctor_access(self, doctor_address, patient_address):
        """
        Vérifie si un médecin a accès aux dossiers d'un patient
        
        Args:
            doctor_address (str): Adresse Ethereum du médecin
            patient_address (str): Adresse Ethereum du patient
            
        Returns:
            bool: True si le médecin a accès, False sinon
        """
        return self.contract.functions.checkDoctorAccess(doctor_address, patient_address).call() 