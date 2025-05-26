from fastapi import APIRouter

router = APIRouter()

@router.get("/results/{result_id}")
async def get_analysis_result(result_id: str):
    """
    Récupère un résultat d'analyse IA par son ID
    """
    return await ai_service.get_analysis_result(result_id)

@router.get("/blockchain/{record_id}")
async def get_blockchain_analysis(record_id: str):
    """
    Récupère un résultat d'analyse IA depuis la blockchain par son ID de record
    """
    return await ai_service.get_blockchain_analysis(record_id) 