"""
This is a patch file to fix Crypto imports.
It creates an alias from Cryptodome to Crypto so packages expecting Crypto can find it.
"""

import sys
import importlib.util
import os

# Add to the system path at the beginning
def fix_crypto_imports():
    try:
        # Try to import Cryptodome
        import Cryptodome
        
        # If Crypto is not available but Cryptodome is, create an alias
        try:
            import Crypto
        except ImportError:
            # Create a Crypto alias in sys.modules for eth_keyfile to use
            sys.modules['Crypto'] = sys.modules['Cryptodome']
            print("Applied patch: Aliased Cryptodome to Crypto")
            
        return True
    except ImportError:
        print("ERROR: Neither Crypto nor Cryptodome could be imported")
        return False

if __name__ == "__main__":
    if fix_crypto_imports():
        print("Crypto import patch applied successfully")
    else:
        print("Failed to apply Crypto import patch") 