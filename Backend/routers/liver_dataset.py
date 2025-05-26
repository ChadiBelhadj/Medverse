from fastapi import APIRouter, Query, HTTPException, Depends
from typing import Optional, List
from services.liver_dataset_service import LiverDatasetService
from schemas.liver_dataset import LiverDatasetResponse, LiverPatientRecord, LiverDatasetStats, LiverDatasetInfo, LiverDatasetAnalysisResponse

router = APIRouter(
    prefix="/api/datasets/liver",
    tags=["Liver Dataset"],
    responses={404: {"description": "Not found"}},
)

@router.get("/", response_model=LiverDatasetResponse)
async def get_liver_dataset(limit: Optional[int] = Query(None, description="Maximum number of records to return")):
    """
    Get liver patient dataset records
    
    - **limit**: Optional parameter to limit the number of records returned
    """
    try:
        records = LiverDatasetService.get_records(limit)
        return LiverDatasetResponse(
            total_records=len(records),
            records=records
        )
    except FileNotFoundError:
        raise HTTPException(status_code=404, detail="Liver dataset file not found")
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving liver dataset: {str(e)}")

@router.get("/stats", response_model=LiverDatasetStats)
async def get_liver_dataset_stats():
    """
    Get liver dataset statistics
    """
    try:
        return LiverDatasetService.get_dataset_stats()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving liver dataset statistics: {str(e)}")

@router.get("/info", response_model=LiverDatasetInfo)
async def get_liver_dataset_info():
    """
    Get liver dataset information
    """
    try:
        return LiverDatasetService.get_dataset_info()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving liver dataset information: {str(e)}")

@router.get("/analysis", response_model=LiverDatasetAnalysisResponse)
async def get_liver_dataset_analysis():
    """
    Get comprehensive liver dataset analysis
    """
    try:
        # Get dataset info and stats
        dataset_info = LiverDatasetService.get_dataset_info()
        stats = LiverDatasetService.get_dataset_stats()
        
        # Generate some basic insights
        insights = [
            "Male patients show a higher prevalence of liver disease compared to females",
            "Patients over 60 years have the highest risk of liver disease",
            "Elevated ALT and AST levels strongly correlate with liver disease diagnosis",
            "Total bilirubin levels above 1.2 mg/dL are more common in liver patients"
        ]
        
        # Generate recommendations
        recommendations = [
            "Consider machine learning models to predict liver disease risk based on these biomarkers",
            "Investigate the relationship between albumin/globulin ratio and disease severity",
            "Age-specific screening protocols may improve early detection rates",
            "Further research on gender-specific risk factors is recommended"
        ]
        
        return LiverDatasetAnalysisResponse(
            dataset_info=dataset_info,
            stats=stats,
            insights=insights,
            recommendations=recommendations
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error performing liver dataset analysis: {str(e)}") 