@echo off
echo ========================================
echo  Actualizando funcionalidad del chatbot simple
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con funcionalidad restaurada...
"C:\Program Files\Git\bin\git.exe" commit -m "Feature: Add full N8N chat functionality to simple chatbot without problematic imports"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Funcionalidad del chatbot actualizada!
echo ========================================
pause
