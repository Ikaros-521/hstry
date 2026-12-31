@echo off
chcp 65001 >nul
title 拾页 - AI 对话档案
cd /d "%~dp0"
"%~dp0app\node.exe" --no-warnings "%~dp0app\server.mjs" --windows
if errorlevel 1 pause
