@echo off
echo ========================================
echo  Actualizando titulo y favicon de la web
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con titulo y favicon actualizados...
"C:\Program Files\Git\bin\git.exe" commit -m "Update: Configure web title as 'WEB-CHATBOT | Plataforma Educativa con IA' and setup favicon properly"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Titulo y favicon actualizados correctamente!
echo ========================================
pause
