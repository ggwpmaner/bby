@echo off
setlocal
for /f "tokens=1,2 delims=." %%a in ('node -p "process.versions.node" 2^>nul') do (
  set NODE_MAJOR=%%a
  set NODE_MINOR=%%b
)
if not defined NODE_MAJOR (
  echo [ERROR] Node.js is not installed. Install Node.js 24.15+ first.
  pause
  exit /b 1
)
node -e "const [a,b,c]=process.versions.node.split('.').map(Number); process.exit((a>24 || (a===24 && (b>15 || (b===15 && c>=0))))?0:1)"
if errorlevel 1 (
  echo [ERROR] This project requires Node.js 24.15.0 or newer.
  echo Current version: 
  node -v
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing dependencies...
  call npm ci
  if errorlevel 1 goto :failed
)
call npm run dev -- --host 0.0.0.0
exit /b %errorlevel%
:failed
echo [ERROR] Dependency installation failed.
pause
exit /b 1
