@echo off
echo ========================================
echo  Configurando WEB-CHATBOT como repositorio principal
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Removiendo remote origin anterior...
"C:\Program Files\Git\bin\git.exe" remote remove origin

echo.
echo Configurando WEB-CHATBOT como origin principal...
"C:\Program Files\Git\bin\git.exe" remote add origin https://github.com/Dontoti02/WEB-CHATBOT.git

echo.
echo Configurando upstream para la rama main...
"C:\Program Files\Git\bin\git.exe" branch --set-upstream-to=origin/main main

echo.
echo Verificando configuracion final...
"C:\Program Files\Git\bin\git.exe" remote -v

echo.
echo Estado del repositorio:
"C:\Program Files\Git\bin\git.exe" status

echo ========================================
echo Repositorio WEB-CHATBOT configurado como principal!
echo ========================================
pause
