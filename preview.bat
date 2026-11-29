@echo off
title Portfolio Local Preview
cd /d "%~dp0"
echo Starting local portfolio server...
start "" http://localhost:8000
node serve.js
pause
