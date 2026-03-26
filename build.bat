@echo off
REM ============================================
REM  Build CodeTeacher as a packaged application
REM ============================================

echo [1/4] Checking prerequisites...

where python >nul 2>&1 || (echo ERROR: Python not found in PATH && exit /b 1)
where npm >nul 2>&1 || (echo ERROR: npm not found in PATH && exit /b 1)

echo       Python: OK
echo       npm:    OK

echo.
echo [2/4] Building frontend...
cd /d "%~dp0frontend"
call npm install
call npm run build
if errorlevel 1 (
    echo ERROR: Frontend build failed
    exit /b 1
)
echo       Frontend build: OK

echo.
echo [3/4] Setting up Python build environment...
cd /d "%~dp0"

if not exist "build_venv" (
    echo       Creating build_venv...
    python -m venv build_venv
)
call build_venv\Scripts\activate

pip install -q -r backend\requirements.txt
pip install -q pyinstaller

echo       Build environment: OK

echo.
echo [4/4] Running PyInstaller...
pyinstaller codeteacher.spec --noconfirm

if errorlevel 1 (
    echo ERROR: PyInstaller build failed
    exit /b 1
)

echo.
echo ============================================
echo  Build complete!
echo  Output: dist\CodeTeacher\CodeTeacher.exe
echo ============================================
echo.
echo To distribute: zip the dist\CodeTeacher folder.
echo Users just unzip and double-click CodeTeacher.exe.
