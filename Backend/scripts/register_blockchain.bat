@echo off
echo ======================================================
echo SCRIPT D'ENREGISTREMENT PATIENT VERS BLOCKCHAIN
echo ======================================================
echo.
echo Ce script va enregistrer tous les patients existants dans la blockchain
echo avec génération aléatoire des informations médicales manquantes.
echo.
echo Démarrage du processus...
echo.

cd %~dp0\..
python -m scripts.register_all_patients_blockchain

echo.
echo Processus terminé. Appuyez sur une touche pour fermer cette fenêtre.
pause > nul 