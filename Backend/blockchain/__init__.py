"""
Module d'intégration blockchain pour l'application médicale
"""
from pathlib import Path
import os

# Créer les répertoires nécessaires s'ils n'existent pas
contracts_dir = Path(__file__).parent.parent / "contracts"
if not contracts_dir.exists():
    os.makedirs(contracts_dir)

# Exporter les classes principales
from .contract_interface import MedicalRecordsContract 