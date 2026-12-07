#!/usr/bin/env python3
"""
Script pour exécuter le test de connexion blockchain avec le patch Crypto
"""
import sys
from pathlib import Path

# Appliquer le patch pour Crypto
def fix_crypto_imports():
    try:
        import Cryptodome
        try:
            import Crypto
        except ImportError:
            sys.modules['Crypto'] = sys.modules['Cryptodome']
            print("Patch appliqué: Cryptodome est maintenant accessible via Crypto")
        return True
    except ImportError:
        print("ERREUR: Ni Crypto ni Cryptodome n'ont pu être importés")
        return False

# Appliquer le patch
if not fix_crypto_imports():
    print("Impossible d'appliquer le patch Crypto")
    sys.exit(1)

# Ajouter le répertoire parent au chemin de recherche des modules
sys.path.append(str(Path(__file__).parent))

# Importer et exécuter le test de connexion
try:
    from blockchain.test_connection import test_connection
    test_connection()
except Exception as e:
    print(f"Erreur lors de l'exécution du test: {e}")
    import traceback
    traceback.print_exc() 