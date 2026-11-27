@echo off
title TrustFeed AI - Instant Web Browser Preview
color 0A
cls

echo =====================================================================
echo           TRUSTFEED AI - INSTANT WEB BROWSER MOBILE PREVIEW
echo =====================================================================
echo.
cd /d "%~dp0trustfeed-ai"

echo Starting Backend & Web Server...
start "TrustFeed Backend Proxy" cmd /k "node server/index.js"
npx expo start --web

pause
