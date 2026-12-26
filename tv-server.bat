@echo off
chcp 65001 >nul
title New Year 2027 - TV server
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js not found. Install it from https://nodejs.org and run again.
  pause
  exit /b 1
)
node "tools\tv-server.js"
pause
