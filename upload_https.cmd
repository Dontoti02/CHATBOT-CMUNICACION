@echo off
echo ========================================
echo  Subiendo a GitHub usando HTTPS
echo  Repository: https://github.com/Dontoti02/ChatBOT-IA.git
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Removiendo remote SSH...
"C:\Program Files\Git\bin\git.exe" remote remove origin

echo Agregando remote HTTPS...
"C:\Program Files\Git\bin\git.exe" remote add origin https://github.com/Dontoti02/ChatBOT-IA.git

echo Verificando estado...
"C:\Program Files\Git\bin\git.exe" status

echo Subiendo a GitHub con HTTPS...
"C:\Program Files\Git\bin\git.exe" push -u origin main

echo ========================================
echo Upload Complete!
echo ========================================
pause
