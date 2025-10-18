@echo off
echo ========================================
echo  Integrando N8N simple con configuracion exacta
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con integracion N8N simple...
"C:\Program Files\Git\bin\git.exe" commit -m "Integration: Add exact N8N createChat configuration with CDN scripts for students only"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo N8N integrado correctamente!
echo ========================================
pause
