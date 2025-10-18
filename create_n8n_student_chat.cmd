@echo off
echo ========================================
echo  Creando chatbot N8N solo para estudiantes
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con chatbot para estudiantes...
"C:\Program Files\Git\bin\git.exe" commit -m "Create: N8N student-only chatbot with ES6 modules and exact configuration"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Chatbot para estudiantes creado!
echo ========================================
pause
