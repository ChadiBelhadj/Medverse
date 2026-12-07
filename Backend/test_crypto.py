try:
    from Crypto.Cipher import AES
    print("Successfully imported Crypto module")
except ImportError as e:
    print(f"Failed to import Crypto module: {e}")

try:
    from Cryptodome.Cipher import AES
    print("Successfully imported Cryptodome module")
except ImportError as e:
    print(f"Failed to import Cryptodome module: {e}")
    
try:
    import cryptography
    print(f"Cryptography version: {cryptography.__version__}")
except ImportError as e:
    print(f"Failed to import cryptography module: {e}") 