@echo off
echo ========================================
echo  Copiando favicon a carpeta public
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Copiando favicon.ico...
copy "src\app\favicon.ico" "public\favicon.ico"

echo.
echo Verificando archivo copiado...
dir "public\favicon.ico"

echo ========================================
echo Favicon copiado correctamente!
echo ========================================
pause
