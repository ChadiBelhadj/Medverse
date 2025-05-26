#!/usr/bin/env python3
"""
Script pour corriger automatiquement le problème d'encodage Crypto/Cryptodome
"""
import os
import sys
import shutil
import site

def fix_crypto_error():
    """Corrige l'erreur d'encodage UTF-8 dans Crypto"""
    
    print("=== CORRECTION DU PROBLÈME D'ENCODAGE CRYPTO ===")
    
    # 1. Trouver le répertoire site-packages
    site_packages = site.getsitepackages()[0]
    print(f"Répertoire site-packages: {site_packages}")
    
    # 2. Chemin vers le dossier Crypto problématique
    crypto_dir = os.path.join(site_packages, "Crypto")
    print(f"Recherche du dossier Crypto à: {crypto_dir}")
    
    # 3. Supprimer le dossier Crypto s'il existe
    if os.path.exists(crypto_dir):
        print(f"Suppression du dossier Crypto corrompu...")
        try:
            # Supprimer le dossier et son contenu
            shutil.rmtree(crypto_dir)
            print("✅ Dossier Crypto supprimé avec succès")
        except Exception as e:
            print(f"❌ Erreur lors de la suppression du dossier: {e}")
            print("Essai de suppression du fichier __init__.py uniquement...")
            
            # Si on ne peut pas supprimer le dossier entier, essayer juste le fichier problématique
            try:
                os.remove(os.path.join(crypto_dir, "__init__.py"))
                print("✅ Fichier __init__.py supprimé avec succès")
            except Exception as e2:
                print(f"❌ Erreur lors de la suppression du fichier: {e2}")
                print("Impossible de corriger automatiquement. Veuillez supprimer manuellement.")
                print(f"Chemin du fichier: {os.path.join(crypto_dir, '__init__.py')}")
                return False
    else:
        print("Le dossier Crypto n'existe pas, vérification des modules...")
    
    # 4. Vérifier l'installation de pycryptodome
    print("\nVérification des modules installés...")
    try:
        import Cryptodome
        print("✅ Module Cryptodome trouvé")
        
        # 5. Créer l'alias en mémoire
        print("Application du patch en mémoire: Cryptodome -> Crypto")
        sys.modules['Crypto'] = Cryptodome
        
        # 6. Tester l'importation
        print("Test de l'importation...")
        import Crypto
        print("✅ Import Crypto réussi!")
        
        print("\n=== CORRECTION TERMINÉE AVEC SUCCÈS ===")
        print("Le problème d'encodage est corrigé pour cette session.")
        print("Pour une solution permanente, utilisez:")
        print("   import sys, Cryptodome")
        print("   sys.modules['Crypto'] = Cryptodome")
        print("Au début de vos scripts utilisant web3")
        
        return True
    except ImportError:
        print("❌ Module Cryptodome non trouvé")
        print("Réinstallation recommandée:")
        print("   pip uninstall -y pycryptodome")
        print("   pip install pycryptodome")
        return False
    except Exception as e:
        print(f"❌ Erreur inattendue: {e}")
        return False

if __name__ == "__main__":
    success = fix_crypto_error()
    
    if success:
        # Tester une fonctionnalité simple de web3
        try:
            print("\n=== TEST DE CONNEXION WEB3 ===")
            from web3 import Web3
            print("✅ Import web3 réussi!")
            
            # Créer une instance Web3 et tester la connexion
            print("Connexion à Ethereum Sepolia...")
            provider_url = "https://sepolia.infura.io/v3/617612ef4d4343b0bd31742cb608dc89"
            web3 = Web3(Web3.HTTPProvider(provider_url))
            
            if web3.is_connected():
                print(f"✅ Connexion réussie! Dernier bloc: {web3.eth.block_number}")
            else:
                print("❌ Échec de la connexion")
        except Exception as e:
            print(f"❌ Erreur lors du test web3: {e}")
    
    # Code de sortie pour les scripts
    sys.exit(0 if success else 1) 