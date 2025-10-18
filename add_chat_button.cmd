@echo off
echo ========================================
echo  Agregando boton flotante visible para el chatbot
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con boton flotante...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Add visible floating chat button for students to interact with N8N chatbot"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Boton flotante agregado!
echo ========================================
pause
