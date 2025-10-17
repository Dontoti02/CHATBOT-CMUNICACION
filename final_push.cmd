@echo off
echo ========================================
echo  Finalizando subida a GitHub
echo ========================================

cd /d "c:\xampp\htdocs\CHAT-BOT-IA-main"

echo Agregando GitHub a known_hosts...
echo github.com ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIOMqqnkVzrm0SdG6UOoqKLsabgH5C9okWi0dh2l9GKJl >> %USERPROFILE%\.ssh\known_hosts

echo Intentando push nuevamente...
"C:\Program Files\Git\bin\git.exe" push -u origin main

echo ========================================
echo Upload Complete!
echo ========================================
pause
