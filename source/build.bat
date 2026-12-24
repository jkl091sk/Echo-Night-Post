@echo off
rem Нужен Go: https://go.dev/dl/
cd /d "%~dp0"
go build -ldflags="-s -w -H=windowsgui" -o "..\Echo Night Post.exe" .
pause
