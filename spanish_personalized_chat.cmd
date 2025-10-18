@echo off
echo ========================================
echo  Personalizando chat en español con nombre del estudiante
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con interfaz en español...
"C:\Program Files\Git\bin\git.exe" commit -m "Personalize: Change N8N chat interface to Spanish with personalized student greeting"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Chat personalizado en español subido!
echo ========================================
pause
