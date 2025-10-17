@echo off
echo ========================================
echo  Arreglando funcionalidad del chat manual
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con el fix del chat...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Add real N8N webhook integration to manual chat interface"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Chat manual funcionando con N8N!
echo ========================================
pause
