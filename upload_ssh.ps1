# PowerShell script to upload project to GitHub using SSH
Write-Host "========================================" -ForegroundColor Green
Write-Host " Uploading Project to GitHub (SSH)" -ForegroundColor Green
Write-Host " Repository: git@github.com:Dontoti02/ChatBOT-IA.git" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Set-Location "c:\xampp\htdocs\CHAT-BOT-IA-main"

$gitPath = "C:\Program Files\Git\bin\git.exe"
if (-not (Test-Path $gitPath)) {
    $gitPath = "C:\Progra~1\Git\bin\git.exe"
}

if (-not (Test-Path $gitPath)) {
    Write-Host "Error: Git not found. Please install Git for Windows." -ForegroundColor Red
    Write-Host "Download from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Using Git from: $gitPath" -ForegroundColor Yellow
Write-Host ""

Write-Host "Initializing Git repository..." -ForegroundColor Cyan
& $gitPath init

Write-Host "Removing existing remote (if any)..." -ForegroundColor Cyan
& $gitPath remote remove origin 2>$null

Write-Host "Adding SSH remote origin..." -ForegroundColor Cyan
& $gitPath remote add origin git@github.com:Dontoti02/ChatBOT-IA.git

Write-Host "Adding all files..." -ForegroundColor Cyan
& $gitPath add .

Write-Host "Creating initial commit..." -ForegroundColor Cyan
& $gitPath commit -m "Initial commit: Complete Next.js chatbot project"

Write-Host "Setting main branch..." -ForegroundColor Cyan
& $gitPath branch -M main

Write-Host "Pushing to GitHub via SSH..." -ForegroundColor Cyan
& $gitPath push -u origin main

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host " Upload Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Read-Host "Press Enter to exit"
