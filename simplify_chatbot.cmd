@echo off
echo ========================================
echo  Simplificando chatbot para evitar errores de deploy
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con chatbot simplificado...
"C:\Program Files\Git\bin\git.exe" commit -m "Simplify: Replace complex N8N chatbot with simple red button to avoid deploy issues"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Chatbot simplificado y subido!
echo ========================================
pause
