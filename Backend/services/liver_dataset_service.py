import pandas as pd
import os
from pathlib import Path
import logging
from typing import List, Dict, Optional
from schemas.liver_dataset import LiverPatientRecord, LiverDatasetStats, LiverDatasetInfo

logger = logging.getLogger(__name__)

# Chemin vers le fichier CSV
LIVER_DATASET_PATH = os.path.join(
    "..", "data et model AI", "data", "Liver", "Liver Patient Dataset (LPD)_train.csv"
)

# Ensure the path is absolute
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVER_DATASET_PATH = os.path.abspath(os.path.join(BASE_DIR, LIVER_DATASET_PATH))

class LiverDatasetService:
    """Service pour gérer les données du dataset de foie"""
    
    @staticmethod
    def read_dataset(limit: Optional[int] = None) -> pd.DataFrame:
        """
        Lire le dataset depuis le fichier CSV
        
        Args:
            limit: Nombre maximal de lignes à retourner (optionnel)
            
        Returns:
            DataFrame contenant les données
        """
        try:
            # Vérifier que le fichier existe
            if not os.path.exists(LIVER_DATASET_PATH):
                logger.error(f"Le fichier {LIVER_DATASET_PATH} n'existe pas")
                raise FileNotFoundError(f"Dataset file not found: {LIVER_DATASET_PATH}")
            
            # Lire le fichier CSV
            df = pd.read_csv(LIVER_DATASET_PATH)
            
            # Renommer les colonnes pour correspondre au schéma
            column_mapping = {
                'Age of the patient': 'age',
                'Gender of the patient': 'gender',
                'Total Bilirubin': 'total_bilirubin',
                'Direct Bilirubin': 'direct_bilirubin',
                'Alkphos Alkaline Phosphotase': 'alkaline_phosphatase',
                'Sgpt Alamine Aminotransferase': 'alamine_aminotransferase',
                'Sgot Aspartate Aminotransferase': 'aspartate_aminotransferase',
                'Total Protiens': 'total_proteins',
                'ALB Albumin': 'albumin',
                'A/G Ratio Albumin and Globulin Ratio': 'albumin_globulin_ratio',
                'Result': 'liver_patient'
            }
            
            df = df.rename(columns=column_mapping)
            
            # Nettoyer les données : remplacer les valeurs manquantes
            df = df.fillna(df.mean(numeric_only=True))
            
            # Convertir le genre en Male/Female
            df['gender'] = df['gender'].astype(str)
            df['gender'] = df['gender'].replace({'': 'Unknown'})
            
            # Limiter le nombre de lignes si demandé
            if limit is not None and limit > 0:
                df = df.head(limit)
                
            return df
        
        except Exception as e:
            logger.error(f"Erreur lors de la lecture du dataset: {str(e)}")
            raise
    
    @staticmethod
    def get_records(limit: Optional[int] = None) -> List[LiverPatientRecord]:
        """
        Obtenir les enregistrements du dataset
        
        Args:
            limit: Nombre maximal d'enregistrements à retourner
            
        Returns:
            Liste des enregistrements de patients
        """
        df = LiverDatasetService.read_dataset(limit)
        
        # Convertir le DataFrame en liste de dictionnaires
        records = df.to_dict(orient='records')
        
        # Convertir en objets LiverPatientRecord
        return [LiverPatientRecord(**record) for record in records]
    
    @staticmethod
    def get_dataset_stats() -> LiverDatasetStats:
        """
        Calculer les statistiques du dataset
        
        Returns:
            Statistiques du dataset
        """
        df = LiverDatasetService.read_dataset()
        
        # Calculer les statistiques
        total_patients = len(df)
        liver_patients = df[df['liver_patient'] == 1].shape[0]
        non_liver_patients = df[df['liver_patient'] == 2].shape[0]  # 2 signifie pas de maladie de foie
        male_patients = df[df['gender'] == 'Male'].shape[0]
        female_patients = df[df['gender'] == 'Female'].shape[0]
        
        # Calculer la distribution par âge
        age_groups = {
            'Under 30': df[df['age'] < 30].shape[0],
            '30-45': df[(df['age'] >= 30) & (df['age'] < 45)].shape[0],
            '45-60': df[(df['age'] >= 45) & (df['age'] < 60)].shape[0],
            'Over 60': df[df['age'] >= 60].shape[0]
        }
        
        return LiverDatasetStats(
            total_patients=total_patients,
            liver_patients=liver_patients,
            non_liver_patients=non_liver_patients,
            male_patients=male_patients,
            female_patients=female_patients,
            age_groups=age_groups
        )
    
    @staticmethod
    def get_dataset_info() -> LiverDatasetInfo:
        """
        Obtenir les informations du dataset
        
        Returns:
            Informations sur le dataset
        """
        return LiverDatasetInfo(
            name="Liver Patient Dataset (LPD)",
            description="Cet ensemble de données contient des dossiers de patients atteints du foie collectés dans le nord-est de l'Andhra Pradesh, en Inde. L'ensemble de données est utilisé pour prédire si un patient souffre d'une maladie du foie sur la base de diverses caractéristiques cliniques et démographiques.",
            source="ILPD (Indian Liver Patient Dataset)",
            variables=[
                {"name": "Age", "description": "Âge du patient en années"},
                {"name": "Gender", "description": "Genre du patient (Homme/Femme)"},
                {"name": "Total Bilirubin", "description": "Taux de bilirubine totale en mg/dL"},
                {"name": "Direct Bilirubin", "description": "Taux de bilirubine directe en mg/dL"},
                {"name": "Alkaline Phosphatase", "description": "Taux de phosphatase alcaline en UI/L"},
                {"name": "Alamine Aminotransferase", "description": "Taux d'alamine aminotransférase en UI/L"},
                {"name": "Aspartate Aminotransferase", "description": "Taux d'aspartate aminotransférase en UI/L"},
                {"name": "Total Proteins", "description": "Taux de protéines totales en g/dL"},
                {"name": "Albumin", "description": "Taux d'albumine en g/dL"},
                {"name": "Albumin/Globulin Ratio", "description": "Rapport albumine/globuline"},
                {"name": "Liver Patient", "description": "Variable cible (1 = patient atteint du foie, 2 = patient non atteint du foie)"}
            ]
        ) 