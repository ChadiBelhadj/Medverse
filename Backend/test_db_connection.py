#!/usr/bin/env python
"""
Script de test pour la connexion à MongoDB et la collection patients.
Utilisez ce script pour vérifier si la base de données est accessible
et si les patients sont correctement stockés.
"""

import sys
import os
import pymongo
import json
from bson import ObjectId, json_util

def main():
    # Détecter l'URL de MongoDB à partir des variables d'environnement ou utiliser localhost par défaut
    mongodb_url = os.environ.get("MONGODB_URL", "mongodb://localhost:27017")
    mongodb_db = os.environ.get("MONGODB_DB", "medical_ai_platform")
    
    print(f"Test de connexion à MongoDB: {mongodb_url}")
    print(f"Base de données: {mongodb_db}")
    
    try:
        # Connexion à MongoDB
        client = pymongo.MongoClient(mongodb_url, serverSelectionTimeoutMS=5000)
        
        # Tester la connexion
        server_info = client.server_info()
        print(f"✅ Connecté à MongoDB: version {server_info.get('version')}")
        
        # Accéder à la base de données
        db = client[mongodb_db]
        
        # Lister les collections
        collections = db.list_collection_names()
        print(f"Collections disponibles: {', '.join(collections)}")
        
        # Vérifier si la collection patients existe
        if "patients" in collections:
            print("✅ Collection 'patients' trouvée")
            
            # Compter le nombre de patients
            patient_count = db.patients.count_documents({})
            print(f"Nombre total de patients: {patient_count}")
            
            # Afficher quelques patients pour vérification
            if patient_count > 0:
                print("\nDétails des 3 premiers patients:")
                
                for i, patient in enumerate(db.patients.find().limit(3)):
                    # Convertir ObjectId en string pour l'affichage
                    patient['_id'] = str(patient['_id'])
                    
                    # Afficher le patient formaté
                    print(f"\nPatient {i+1}:")
                    print(json.dumps(patient, indent=2, default=json_util.default))
                
                # Rechercher un patient spécifique par son ID
                specific_id = "68247eb4a9d8ed7cdfa9e7df"  # ID du patient mentionné dans le message
                print(f"\nRecherche du patient avec ID: {specific_id}")
                
                try:
                    specific_patient = db.patients.find_one({"_id": ObjectId(specific_id)})
                    if specific_patient:
                        specific_patient['_id'] = str(specific_patient['_id'])
                        print("✅ Patient trouvé:")
                        print(json.dumps(specific_patient, indent=2, default=json_util.default))
                    else:
                        print("❌ Patient non trouvé avec cet ID")
                except Exception as e:
                    print(f"❌ Erreur lors de la recherche du patient: {e}")
            else:
                print("❌ La collection 'patients' est vide")
        else:
            print("❌ La collection 'patients' n'existe pas")
        
        print("\n✅ Test terminé avec succès")
        return 0
    except pymongo.errors.ServerSelectionTimeoutError as e:
        print(f"❌ Erreur de connexion à MongoDB (timeout): {e}")
        print("Vérifiez que MongoDB est en cours d'exécution et accessible")
        return 1
    except Exception as e:
        print(f"❌ Erreur lors du test: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main()) 