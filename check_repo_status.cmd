@echo off
echo ========================================
echo  Estado actual del repositorio
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Ultimos commits:
"C:\Program Files\Git\bin\git.exe" log --oneline -5

echo.
echo Estado actual:
"C:\Program Files\Git\bin\git.exe" status

echo.
echo Archivos en el repositorio remoto:
"C:\Program Files\Git\bin\git.exe" ls-tree -r --name-only HEAD | wc -l
echo archivos totales en el repositorio

echo ========================================
pause
