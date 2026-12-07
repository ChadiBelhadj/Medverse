@echo off
echo ======================================================
echo SCRIPT D'ENREGISTREMENT PATIENT UNIQUE VERS BLOCKCHAIN
echo ======================================================
echo.

if "%~1"=="" (
    echo ERREUR: Vous devez spécifier l'ID du patient.
    echo.
    echo Usage: register_single_patient.bat ID_PATIENT
    echo.
    echo Exemple: register_single_patient.bat 68247eb4a9d8ed7cdfa9e7df
    goto end
)

echo ID du patient à enregistrer: %~1
echo.
echo Démarrage du processus...
echo.

cd %~dp0\..
python -m scripts.register_single_patient %~1

:end
echo.
echo Processus terminé. Appuyez sur une touche pour fermer cette fenêtre.
pause > nul 