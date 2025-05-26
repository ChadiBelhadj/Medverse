from eth_account.messages import encode_defunct
from web3 import Web3
import logging

logger = logging.getLogger(__name__)

def verify_ethereum_signature(message: str, signature: str, address: str) -> bool:
    """
    Verify that a message was signed by the owner of an Ethereum address
    
    Args:
        message: The original message that was signed
        signature: The signature (hexadecimal string)
        address: The Ethereum address that allegedly signed the message (hexadecimal string)
        
    Returns:
        bool: True if the signature is valid, False otherwise
    """
    try:
        logger.info(f"Starting signature verification for address: {address}")
        logger.info(f"Message to verify: {message}")
        logger.info(f"Signature (first 10 chars): {signature[:10]}...")
        
        # Initialize web3
        w3 = Web3()
        
        # Encode the message for verification
        encoded_message = encode_defunct(text=message)
        logger.info("Message encoded successfully")
        
        # Extract the signing address from the signature
        try:
            recovered_address = w3.eth.account.recover_message(
                encoded_message,
                signature=signature
            )
            logger.info(f"Recovered address: {recovered_address}")
        except Exception as e:
            logger.error(f"Error recovering address from signature: {e}")
            return False
        
        # Compare with the provided address (case-insensitive)
        is_valid = recovered_address.lower() == address.lower()
        
        logger.info(f"Signature verification: {'Valid' if is_valid else 'Invalid'}")
        logger.info(f"Recovered address: {recovered_address.lower()}")
        logger.info(f"Provided address:  {address.lower()}")
        
        return is_valid
        
    except Exception as e:
        logger.error(f"Error verifying Ethereum signature: {e}")
        # Log the full stack trace
        import traceback
        logger.error(f"Exception traceback: {traceback.format_exc()}")
        return False 