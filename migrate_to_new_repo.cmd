@echo off
echo ========================================
echo  Migrando toda la web al nuevo repositorio WEB-CHATBOT
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Verificando estado actual...
"C:\Program Files\Git\bin\git.exe" status

echo.
echo Agregando todos los archivos...
"C:\Program Files\Git\bin\git.exe" add .

echo.
echo Creando commit final con toda la web...
"C:\Program Files\Git\bin\git.exe" commit -m "Complete: Full web application with N8N chatbot in Spanish for students"

echo.
echo Agregando nuevo remote para WEB-CHATBOT...
"C:\Program Files\Git\bin\git.exe" remote add web-chatbot git@github.com:Dontoti02/WEB-CHATBOT.git

echo.
echo Configurando rama main...
"C:\Program Files\Git\bin\git.exe" branch -M main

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
