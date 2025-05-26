from pydantic import BaseModel, Field
from typing import List, Optional

class LiverPatientRecord(BaseModel):
    """Schema for an individual liver patient record"""
    age: int
    gender: str
    total_bilirubin: float = Field(..., description="Total Bilirubin in mg/dL")
    direct_bilirubin: float = Field(..., description="Direct Bilirubin in mg/dL")
    alkaline_phosphatase: float = Field(..., description="Alkaline Phosphatase in IU/L")
    alamine_aminotransferase: float = Field(..., description="Alamine Aminotransferase in IU/L")
    aspartate_aminotransferase: float = Field(..., description="Aspartate Aminotransferase in IU/L")
    total_proteins: float = Field(..., description="Total Proteins in g/dL")
    albumin: float = Field(..., description="Albumin in g/dL")
    albumin_globulin_ratio: float = Field(..., description="Albumin and Globulin Ratio")
    liver_patient: int = Field(..., description="Target: 1 for liver patient, 0 for non-liver patient")

class LiverDatasetResponse(BaseModel):
    """Schema for responding with liver patient dataset"""
    total_records: int
    records: List[LiverPatientRecord]
    
class LiverDatasetStats(BaseModel):
    """Schema for liver dataset statistics"""
    total_patients: int
    liver_patients: int
    non_liver_patients: int
    male_patients: int
    female_patients: int
    age_groups: dict
    
class LiverDatasetInfo(BaseModel):
    """Schema for dataset information"""
    name: str
    description: str
    source: str
    variables: List[dict]
    
class LiverDatasetAnalysisResponse(BaseModel):
    """Schema for responding with dataset analysis"""
    dataset_info: LiverDatasetInfo
    stats: LiverDatasetStats
    insights: List[str]
    recommendations: List[str] 