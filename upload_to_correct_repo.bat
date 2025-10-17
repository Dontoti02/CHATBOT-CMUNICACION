@echo off
echo ========================================
echo  Uploading Project to GitHub
echo  Repository: https://github.com/Dontoti02/ChatBOT-IA.git
echo ========================================
echo.

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

REM Try different Git paths
set "GIT_PATH="
if exist "C:\Program Files\Git\bin\git.exe" set "GIT_PATH=C:\Program Files\Git\bin\git.exe"
if exist "C:\Program Files (x86)\Git\bin\git.exe" set "GIT_PATH=C:\Program Files (x86)\Git\bin\git.exe"
if exist "C:\Git\bin\git.exe" set "GIT_PATH=C:\Git\bin\git.exe"

if "%GIT_PATH%"=="" (
    echo Error: Git not found. Please install Git for Windows.
    echo Download from: https://git-scm.com/download/win
    pause
    exit /b 1
)

echo Using Git from: %GIT_PATH%
echo.

echo Initializing Git repository...
"%GIT_PATH%" init

echo Adding remote origin...
"%GIT_PATH%" remote add origin https://github.com/Dontoti02/ChatBOT-IA.git

echo Adding all files...
"%GIT_PATH%" add .

echo Creating initial commit...
"%GIT_PATH%" commit -m "Initial commit: Complete Next.js chatbot project with N8N integration"

echo Setting main branch...
"%GIT_PATH%" branch -M main

echo Pushing to GitHub...
"%GIT_PATH%" push -u origin main

echo.
echo ========================================
echo  Upload Complete!
echo ========================================
echo.
pause
