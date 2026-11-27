@echo off
title TrustFeed AI - Mobile App Launcher
color 0B
cls

echo =====================================================================
echo                TRUSTFEED AI - MOBILE APPLICATION LAUNCHER
echo          AI-Powered Social Media & Real-Time Fact-Checking
echo =====================================================================
echo.
echo [1/3] Navigating to project directory...
cd /d "%~dp0trustfeed-ai"

echo.
echo [2/3] Starting Secure Backend Proxy Server (Port 3001)...
start "TrustFeed Backend Proxy" cmd /k "node server/index.js"

echo.
echo [3/3] Starting Expo Mobile Development Server...
echo.
echo ---------------------------------------------------------------------
echo  HOW TO ACCESS ON YOUR MOBILE PHONE:
echo  1. Open the "Expo Go" app on your Android device (Google Play Store).
echo  2. Scan the QR code displayed below using the Expo Go camera.
echo  3. The full TrustFeed AI app will load automatically!
echo ---------------------------------------------------------------------
echo.

npx expo start --tunnel

pause
