@echo off
setlocal EnableExtensions
cd /d "%~dp0"
echo.
echo ==========================================================
echo       MoneyNest Demo - Development Only
echo ==========================================================
echo.
echo WARNING: Includes a PUBLIC demo account and fictional data.
echo Do not deploy this demo database to production.
echo.

where python >nul 2>&1
if errorlevel 1 (
  echo ERROR: Python 3.11+ is required. Install Python and add it to PATH.
  pause
  exit /b 1
)
where npm >nul 2>&1
if errorlevel 1 (
  echo ERROR: Node.js 22 LTS and npm are required.
  pause
  exit /b 1
)

if not exist "Backend\.venv\Scripts\python.exe" (
  echo [1/5] Creating Python virtual environment...
  python -m venv "Backend\.venv"
  if errorlevel 1 goto :failure
)
echo [2/5] Installing backend dependencies...
"Backend\.venv\Scripts\python.exe" -m pip install -r "Backend\requirements.txt"
if errorlevel 1 goto :failure

if not exist "Backend\moneynest.db" (
  echo [3/5] Creating local demo database...
  "Backend\.venv\Scripts\python.exe" "Backend\seed_demo.py"
  if errorlevel 1 goto :failure
) else (
  echo [3/5] Using included demo database.
)
if not exist "Backend\.env" copy /Y "Backend\.env.example" "Backend\.env" >nul
if not exist "Frontend\.env.local" copy /Y "Frontend\.env.example" "Frontend\.env.local" >nul

if not exist "Frontend\node_modules\next" (
  echo [4/5] Installing frontend dependencies...
  pushd "Frontend"
  call npm ci
  if errorlevel 1 (
    popd
    goto :failure
  )
  popd
) else (
  echo [4/5] Existing frontend dependencies detected.
)

echo [5/5] Starting API and frontend...
start "MoneyNest API" /D "%~dp0Backend" "%~dp0Backend\.venv\Scripts\python.exe" -m uvicorn app.main:app --reload --port 8000
start "MoneyNest Web" /D "%~dp0Frontend" cmd /k "npm run dev"
echo.
echo Open: http://localhost:3000
echo Demo email: durgam@gmail.com
echo Demo password: 12345678
echo.
echo Keep both opened server windows running while using MoneyNest.
pause
exit /b 0

:failure
echo.
echo Setup failed. Read START_HERE.md for manual installation steps.
pause
exit /b 1
