@echo off
echo ========================================
echo  Uploading to: git@github.com:Dontoti02/ChatBOT-IA.git (SSH)
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

"C:\Program Files\Git\bin\git.exe" init
"C:\Program Files\Git\bin\git.exe" remote remove origin
"C:\Program Files\Git\bin\git.exe" remote add origin git@github.com:Dontoti02/ChatBOT-IA.git
"C:\Program Files\Git\bin\git.exe" add .
"C:\Program Files\Git\bin\git.exe" commit -m "Initial commit"
"C:\Program Files\Git\bin\git.exe" branch -M main
"C:\Program Files\Git\bin\git.exe" push -u origin main

echo ========================================
echo Upload Complete!
echo ========================================
pause
