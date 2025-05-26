"""
Configuration pour l'intégration blockchain
"""

# URL du fournisseur Ethereum Sepolia
WEB3_PROVIDER_URL = "https://sepolia.infura.io/v3/617612ef4d4343b0bd31742cb608dc89"

# Adresse du contrat déployé
CONTRACT_ADDRESS = "0xcca2CF77A280FCb5B3E7De66db15e6f01C75779e"

# Clé privée du compte administrateur (pour déployer et gérer le contrat)
# Ne jamais stocker en clair en production - utiliser des variables d'environnement!
ADMIN_PRIVATE_KEY = "0de405ddcd7ae0dcdb38e495e2f70f050619519737c9f263b365bcb4056ab709"

# Adresse ERC20 du token (si utilisé)
TOKEN_ADDRESS = ""

# Frais de gaz recommandés pour Sepolia (réduits pour limiter le coût)
GAS_LIMIT = 800000  # Augmenté à 800000 pour éviter les erreurs "out of gas"

# Codes d'erreur
ERRORS = {
    "AUTHENTICATION_FAILED": "Échec de l'authentification sur la blockchain",
    "CONTRACT_ERROR": "Erreur lors de l'interaction avec le contrat intelligent",
    "CONNECTION_ERROR": "Impossible de se connecter au réseau Ethereum",
    "PERMISSION_DENIED": "Permission refusée pour effectuer cette opération",
    "RECORD_NOT_FOUND": "Dossier médical introuvable",
    "PATIENT_NOT_FOUND": "Patient introuvable",
    "DOCTOR_NOT_FOUND": "Médecin introuvable",
    "CONSENT_REQUIRED": "Consentement du patient requis"
}

# États des transactions
TRANSACTION_STATES = {
    "PENDING": "En attente",
    "CONFIRMED": "Confirmée",
    "FAILED": "Échouée"
}

# Configuration spécifique à Sepolia
SEPOLIA_CONFIG = {
    "CHAIN_ID": 11155111,
    "BLOCK_EXPLORER": "https://sepolia.etherscan.io",
    "CONFIRMATIONS_REQUIRED": 2
}

# Dossiers pour le stockage local
BLOCKCHAIN_FOLDER = "blockchain_data"
ABI_FOLDER = "contracts"

# Paramètres d'accès
MAX_RETRIES = 3
REQUEST_TIMEOUT = 30 