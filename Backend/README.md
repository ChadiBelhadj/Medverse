# Medical AI Platform - Backend API

API backend pour la plateforme de santé intelligente et sécurisée utilisant FastAPI et MongoDB.

## 📋 Fonctionnalités

- 🔐 Authentification sécurisée avec JWT
- 📤 Upload et gestion d'images médicales
- 🔍 Extraction de texte OCR à partir des images
- 🤖 Analyse IA des images médicales
- 📊 Visualisation des résultats d'analyse
- 👨‍⚕️ Validation médicale des résultats

## 🚀 Installation

### Prérequis

- Python 3.8+
- MongoDB
- (Optionnel) Tesseract OCR pour l'extraction de texte

### Étapes d'installation

1. Cloner le dépôt

```bash
git clone <repository-url>
cd medical-ai-platform/Backend
```

2. Créer un environnement virtuel

```bash
python -m venv venv
source venv/bin/activate  # Sur Windows: venv\Scripts\activate
```

3. Installer les dépendances

```bash
pip install -r requirements.txt
```

4. Configurer les variables d'environnement

Créez un fichier `.env` avec les valeurs suivantes (à adapter selon votre configuration) :

```
# Configuration MongoDB
MONGODB_URL=mongodb://localhost:27017
MONGODB_DB=medical_ai_platform

# Configuration JWT
SECRET_KEY=your_super_secret_key_to_change_in_production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Configuration de l'application
DEBUG=True
MAX_IMAGE_SIZE=170000  # 166 KB environ

# Chemins
UPLOADS_DIR=uploads
MODELS_DIR=../data et model AI/model AI
DATA_DIR=../data et model AI/data

# CORS
ORIGINS=["http://localhost:3000", "http://localhost:5173"]
```

5. (Optionnel) Installer Tesseract OCR

- Windows: Télécharger et installer depuis [GitHub](https://github.com/UB-Mannheim/tesseract/wiki)
- Linux: `sudo apt-get install tesseract-ocr`
- macOS: `brew install tesseract`

## 🏃‍♂️ Exécution

1. Démarrer l'application

```bash
cd Backend
uvicorn app.main:app --reload
```

2. Accéder à la documentation API

Ouvrir [http://localhost:8000/docs](http://localhost:8000/docs) dans votre navigateur.

## 📁 Structure du projet

```
Backend/
├── app/                  # Package principal
│   ├── __init__.py
│   └── main.py           # Point d'entrée de l'application
├── config/               # Configuration
│   ├── __init__.py
│   ├── database.py       # Connexion MongoDB
│   └── settings.py       # Paramètres de l'application
├── models/               # Modèles de données
├── routers/              # Routes API
│   ├── __init__.py
│   ├── auth.py           # Authentification
│   ├── images.py         # Gestion des images
│   └── ai.py             # Analyse IA
├── schemas/              # Schémas Pydantic
│   ├── __init__.py
│   ├── user.py           # Utilisateurs
│   ├── image.py          # Images
│   ├── ai_result.py      # Résultats IA
│   └── consent.py        # Consentements
├── services/             # Services métier
│   ├── __init__.py
│   ├── user_service.py   # Gestion des utilisateurs
│   ├── image_service.py  # Gestion des images
│   └── ai_service.py     # Services IA
├── utils/                # Utilitaires
│   ├── __init__.py
│   ├── security.py       # Sécurité et auth
│   ├── ocr.py            # Extraction de texte
│   └── ai_loader.py      # Chargement des modèles IA
├── uploads/              # Dossier de stockage des images
├── .env                  # Variables d'environnement
├── requirements.txt      # Dépendances
└── README.md             # Ce fichier
```

## 👥 API Endpoints

### 🔐 Authentification

- `POST /auth/login` - Connexion utilisateur

### 📤 Images médicales

- `POST /images/upload` - Upload d'une nouvelle image
- `GET /images/my-images` - Liste des images de l'utilisateur
- `GET /images/user/{user_id}` - Liste des images d'un utilisateur (médecins)
- `GET /images/{image_id}` - Détails d'une image
- `PUT /images/{image_id}` - Mise à jour des métadonnées
- `DELETE /images/{image_id}` - Suppression d'une image

### 🤖 Analyse IA

- `GET /ai/models` - Liste des modèles IA disponibles
- `POST /ai/analyze/{image_id}` - Analyse d'une image
- `GET /ai/results/{result_id}` - Détails d'un résultat d'analyse
- `GET /ai/results/image/{image_id}` - Résultats pour une image
- `PUT /ai/validate/{result_id}` - Validation médicale d'un résultat