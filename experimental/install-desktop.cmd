@echo off
chcp 65001 >nul
node "%~dp0..\repo\experimental\install-desktop.mjs" %*
pause
