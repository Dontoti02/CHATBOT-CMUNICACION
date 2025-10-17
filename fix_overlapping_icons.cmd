@echo off
echo ========================================
echo  Arreglando iconos superpuestos del chatbot
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con el fix...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Remove overlapping chatbot icons and improve cleanup system"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Fix de iconos superpuestos aplicado!
echo ========================================
pause
