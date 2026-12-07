#!/usr/bin/env python3
"""
Script pour installer le patch Crypto de façon permanente
"""
import sys
import site
import os
from pathlib import Path

def install_crypto_patch():
    """Installe un patch permanent pour Crypto"""
    print("Installation du patch Crypto...")
    
    # Contenu du patch
    patch_content = '''"""
Ce module crée un alias pour Cryptodome vers Crypto
pour compatibilité avec les bibliothèques qui utilisent Crypto.
"""
import sys
import importlib.util

# Vérifier si Cryptodome est disponible
try:
    import Cryptodome
except ImportError:
    print("ERREUR: Cryptodome n'est pas installé. Exécutez 'pip install pycryptodome'")
    sys.exit(1)

# Créer l'alias si Crypto n'est pas disponible
try:
    import Crypto
except ImportError:
    # Créer l'alias
    sys.modules['Crypto'] = sys.modules['Cryptodome']
    print("Patch appliqué: Cryptodome est accessible via Crypto")
'''
    
    # Créer le répertoire pour le patch si nécessaire
    try:
        # Trouver le répertoire site-packages
        site_packages = site.getsitepackages()[0]
        print(f"Site packages dir: {site_packages}")
        
        # Créer le répertoire Crypto s'il n'existe pas
        crypto_dir = Path(site_packages) / "Crypto"
        if not crypto_dir.exists():
            crypto_dir.mkdir(exist_ok=True)
            
        # Créer le fichier __init__.py
        init_file = crypto_dir / "__init__.py"
        with open(init_file, "w") as f:
            f.write(patch_content)
        
        print(f"Patch créé à {init_file}")
        print("Installation réussie ✅")
        
        # Vérifier que le patch fonctionne
        try:
            # Forcer le reload de Crypto s'il était déjà importé
            if 'Crypto' in sys.modules:
                del sys.modules['Crypto']
                
            import Crypto
            print("Test d'import Crypto réussi ✅")
            return True
        except ImportError as e:
            print(f"ERREUR: Le patch ne fonctionne pas: {e}")
            return False
            
    except Exception as e:
        print(f"ERREUR lors de l'installation du patch: {e}")
        return False

if __name__ == "__main__":
    if install_crypto_patch():
        print("Le patch Crypto est maintenant installé et fonctionnel.")
        print("Les opérations blockchain devraient fonctionner correctement.")
    else:
        print("Échec de l'installation du patch Crypto.")
        print("Vérifiez les permissions et que pycryptodome est bien installé.") 