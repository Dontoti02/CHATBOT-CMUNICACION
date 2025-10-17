@echo off
echo ========================================
echo  Mejorando diseño y funcionalidad del chatbot
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con las mejoras...
"C:\Program Files\Git\bin\git.exe" commit -m "Feat: Add colorful animated chatbot button with manual chat interface fallback"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Chatbot mejorado y subido!
echo ========================================
pause
