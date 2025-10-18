@echo off
echo ========================================
echo  Migrando con HTTPS al repositorio WEB-CHATBOT
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Removiendo remote SSH anterior...
"C:\Program Files\Git\bin\git.exe" remote remove web-chatbot

echo.
echo Agregando nuevo remote con HTTPS...
"C:\Program Files\Git\bin\git.exe" remote add web-chatbot https://github.com/Dontoti02/WEB-CHATBOT.git

echo.
echo Subiendo toda la web al nuevo repositorio...
"C:\Program Files\Git\bin\git.exe" push -u web-chatbot main

echo.
echo Verificando remotes configurados...
"C:\Program Files\Git\bin\git.exe" remote -v

echo ========================================
echo Web completa migrada al repositorio WEB-CHATBOT!
echo ========================================
pause
