@echo off
echo ========================================
echo  Arreglando error de consola del chatbot
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con el fix...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Replace console.error with informative logging and improve N8N container detection"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Error de consola arreglado!
echo ========================================
pause
