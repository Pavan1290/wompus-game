@echo off
REM Wumpus Game - Quick Start Script for Windows

echo ===================================
echo Wumpus World Game - Startup Script
echo ===================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.8+ from https://www.python.org
    pause
    exit /b 1
)

echo Step 1: Checking Python installation...
python --version
echo.

REM Check if virtual environment exists
if not exist "venv\" (
    echo Step 2: Creating virtual environment...
    python -m venv venv
    echo Virtual environment created!
    echo.
)

REM Activate virtual environment
echo Step 3: Activating virtual environment...
call venv\Scripts\activate.bat
echo.

REM Install requirements
echo Step 4: Installing dependencies...
pip install -r requirements.txt
echo.

REM Run Flask app
echo Step 5: Starting Flask application...
echo.
echo ===================================
echo Wumpus World Game is running!
echo Open your browser to: http://localhost:5000
echo Press Ctrl+C to stop the server
echo ===================================
echo.

python app.py
