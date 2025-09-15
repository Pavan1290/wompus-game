#!/usr/bin/env pwsh

# Wumpus Game - Quick Start Script for PowerShell

Write-Host "===================================" -ForegroundColor Cyan
Write-Host "Wumpus World Game - Startup Script" -ForegroundColor Cyan
Write-Host "===================================" -ForegroundColor Cyan
Write-Host ""

# Check if Python is installed
try {
    python --version | Out-Null
} catch {
    Write-Host "ERROR: Python is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Python 3.8+ from https://www.python.org" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

Write-Host "Step 1: Checking Python installation..." -ForegroundColor Yellow
python --version
Write-Host ""

# Check if virtual environment exists
if (-not (Test-Path "venv")) {
    Write-Host "Step 2: Creating virtual environment..." -ForegroundColor Yellow
    python -m venv venv
    Write-Host "Virtual environment created!" -ForegroundColor Green
    Write-Host ""
}

# Activate virtual environment
Write-Host "Step 3: Activating virtual environment..." -ForegroundColor Yellow
& "venv\Scripts\Activate.ps1"
Write-Host ""

# Install requirements
Write-Host "Step 4: Installing dependencies..." -ForegroundColor Yellow
pip install -r requirements.txt
Write-Host ""

# Run Flask app
Write-Host "Step 5: Starting Flask application..." -ForegroundColor Yellow
Write-Host ""
Write-Host "===================================" -ForegroundColor Green
Write-Host "Wumpus World Game is running!" -ForegroundColor Green
Write-Host "Open your browser to: http://localhost:5000" -ForegroundColor Green
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Green
Write-Host "===================================" -ForegroundColor Green
Write-Host ""

python app.py
