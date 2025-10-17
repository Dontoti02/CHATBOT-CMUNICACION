@echo off
echo ========================================
echo  Optimizando configuracion N8N definitiva
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con optimizacion N8N...
"C:\Program Files\Git\bin\git.exe" commit -m "Feat: Add definitive N8N configuration with dual initialization and webhook URL"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo N8N configurado definitivamente!
echo ========================================
pause
