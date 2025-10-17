@echo off
echo ========================================
echo  Arreglando error de console.log
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con el fix...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Correct event listener for openChat function to prevent console.log error"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Error de console.log arreglado!
echo ========================================
pause
