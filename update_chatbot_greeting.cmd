@echo off
echo ========================================
echo  Actualizando saludo del chatbot
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit...
"C:\Program Files\Git\bin\git.exe" commit -m "Update: Remove Nathan name from chatbot greeting, now says 'soy tu profesor virtual'"

echo Subiendo cambios...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Saludo del chatbot actualizado!
echo ========================================
pause
