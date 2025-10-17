@echo off
echo ========================================
echo  Arreglando funcion sendManualMessage
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con el fix de la funcion...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Move sendManualMessage function to proper TypeScript context"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Funcion sendManualMessage arreglada!
echo ========================================
pause
