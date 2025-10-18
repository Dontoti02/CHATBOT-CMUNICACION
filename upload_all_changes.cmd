@echo off
echo ========================================
echo  Subiendo TODOS los cambios al repositorio
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Verificando estado del repositorio...
"C:\Program Files\Git\bin\git.exe" status

echo.
echo Agregando TODOS los archivos (incluyendo nuevos y modificados)...
"C:\Program Files\Git\bin\git.exe" add .

echo.
echo Verificando que archivos se van a commitear...
"C:\Program Files\Git\bin\git.exe" status

echo.
echo Creando commit con todos los cambios...
"C:\Program Files\Git\bin\git.exe" commit -m "Update: All latest changes - fixed overlapping icons, Suspense boundary, and project cleanup"

echo.
echo Subiendo todos los cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo.
echo ========================================
echo TODOS los cambios subidos exitosamente!
echo ========================================
pause
