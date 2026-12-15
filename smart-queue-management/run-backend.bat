@echo off
cd /d "%~dp0backend\backend"
echo Starting the backend on http://localhost:8080 ...
call mvn spring-boot:run
pause
