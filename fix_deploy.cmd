@echo off
echo ========================================
echo  Subiendo fix para error de Suspense
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando cambios...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit con el fix...
"C:\Program Files\Git\bin\git.exe" commit -m "Fix: Wrap useSearchParams in Suspense boundary for reset-password page"

echo Subiendo cambios a GitHub...
"C:\Program Files\Git\bin\git.exe" push origin main

echo ========================================
echo Fix aplicado y subido!
echo ========================================
pause
