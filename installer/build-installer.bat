@echo off
rem Нужен Inno Setup 6: https://jrsoftware.org/isdl.php
"%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" "%~dp0setup.iss"
pause
