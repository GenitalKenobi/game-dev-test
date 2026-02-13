@echo off
REM Stick Fighter - Auto-install and Run Script
REM This script will install dependencies if needed and launch the game

color 0A
title Stick Fighter - Initializing...

echo.
echo ========================================
echo   Stick Fighter Game Launcher
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js is not installed or not in PATH
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Make sure to add Node.js to your PATH during installation
    echo.
    pause
    exit /b 1
)

echo [OK] Node.js found
node --version
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo [INFO] Installing dependencies...
    echo This may take a minute on first run...
    echo.
    call npm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install dependencies
        pause
        exit /b 1
    )
    echo [OK] Dependencies installed
) else (
    echo [OK] Dependencies already installed
)

echo.
echo [INFO] Launching Stick Fighter...
echo.

REM Start the game
call npm start

REM If npm start fails, show error
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to start the game
    pause
    exit /b 1
)
