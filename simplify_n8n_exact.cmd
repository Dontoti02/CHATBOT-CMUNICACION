@echo off
echo ========================================
echo  Simplificando N8N con logica exacta proporcionada
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con logica exacta...
"C:\Program Files\Git\bin\git.exe" commit -m "Simplify: Use exact N8N createChat logic with ES6 module script as provided by user"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo N8N simplificado con logica exacta!
echo ========================================
pause
