@echo off
echo ========================================
echo  Configurando Git y completando subida
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Configurando usuario Git...
"C:\Program Files\Git\bin\git.exe" config --global user.email "dontoti02@gmail.com"
"C:\Program Files\Git\bin\git.exe" config --global user.name "Dontoti02"

echo Verificando estado del repositorio...
"C:\Program Files\Git\bin\git.exe" status

echo Agregando archivos nuevamente...
"C:\Program Files\Git\bin\git.exe" add .

echo Creando commit...
"C:\Program Files\Git\bin\git.exe" commit -m "Initial commit: Complete Next.js chatbot project"

echo Configurando rama main...
"C:\Program Files\Git\bin\git.exe" branch -M main

echo Subiendo a GitHub...
"C:\Program Files\Git\bin\git.exe" push -u origin main

echo ========================================
echo Upload Complete!
echo ========================================
pause
