@echo off
echo ========================================
echo  Sincronizacion final con WEB-CHATBOT
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Haciendo fetch del repositorio...
"C:\Program Files\Git\bin\git.exe" fetch origin

echo.
echo Agregando archivos finales...
"C:\Program Files\Git\bin\git.exe" add .

echo.
echo Commit final de migracion...
"C:\Program Files\Git\bin\git.exe" commit -m "Final: Complete migration to WEB-CHATBOT repository with all migration scripts"

echo.
echo Push final al repositorio principal...
"C:\Program Files\Git\bin\git.exe" push origin main

echo.
echo Configurando upstream correctamente...
"C:\Program Files\Git\bin\git.exe" branch --set-upstream-to=origin/main main

echo.
echo Verificacion final del repositorio:
"C:\Program Files\Git\bin\git.exe" remote -v
echo.
"C:\Program Files\Git\bin\git.exe" status

echo ========================================
echo WEB-CHATBOT configurado y sincronizado correctamente!
echo ========================================
pause
