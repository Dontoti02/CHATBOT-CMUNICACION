@echo off
echo ========================================
echo  Arreglando interaccion del boton del chatbot
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con interaccion mejorada...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Improve chat button interaction with multiple opening methods and proper instance management"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Interaccion del chatbot mejorada!
echo ========================================
pause
