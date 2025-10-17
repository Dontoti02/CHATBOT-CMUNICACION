@echo off
echo ========================================
echo  Uploading Project to GitHub
echo ========================================
echo.

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Initializing Git repository...
git init

echo Adding remote origin...
git remote add origin https://github.com/Donto102/WEB-CHATBOT.git

echo Adding all files...
git add .

echo Creating initial commit...
git commit -m "Initial commit: Complete Next.js chatbot project with N8N integration"

echo Pushing to GitHub...
git push -u origin main

echo.
echo ========================================
echo  Upload Complete!
echo ========================================
echo.
echo If you see any errors above, try running:
echo git push -u origin master
echo.
pause
