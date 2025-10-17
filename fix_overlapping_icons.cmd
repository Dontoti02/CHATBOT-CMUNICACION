@echo off
echo ========================================
echo  Arreglando iconos superpuestos del chatbot
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con el fix...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Remove overlapping chatbot icons - keep only red fallback button"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Iconos arreglados y subidos!
echo ========================================
pause
