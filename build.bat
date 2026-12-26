@echo off
setlocal
node -e "const [a,b,c]=process.versions.node.split('.').map(Number); process.exit((a>24 || (a===24 && (b>15 || (b===15 && c>=0))))?0:1)"
if errorlevel 1 (
  echo [ERROR] Install Node.js 24.15.0 or newer before building.
  node -v
  pause
  exit /b 1
)
if not exist node_modules (
  call npm ci
  if errorlevel 1 goto :failed
)
call npm run check
if errorlevel 1 goto :failed
call npm run build
if errorlevel 1 goto :failed
echo.
echo Build completed. Static files are in the build folder.
pause
exit /b 0
:failed
echo [ERROR] Build failed. Review the error above.
pause
exit /b 1
