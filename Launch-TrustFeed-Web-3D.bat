@echo off
title TrustFeed AI - 3D Web Application & Mobile Hub
color 0B
cls

echo =====================================================================
echo           TRUSTFEED AI - 3D WEB APPLICATION & MOBILE HUB
echo        Interactive Three.js Truth Sphere & Responsive Platform
echo =====================================================================
echo.
echo [1/2] Navigating to web directory...
cd /d "%~dp0web"

echo.
echo [2/2] Launching Vite Server on all network interfaces (0.0.0.0:5173)...
echo.
echo ---------------------------------------------------------------------
echo  HOW TO ACCESS RIGHT NOW:
echo.
echo  PC Browser:      http://localhost:5173
echo  Mobile Phone:    http://10.253.241.190:5173
echo.
echo  Tip: On your phone browser (Chrome/Safari), tap "Add to Home Screen"
echo       for a full native app experience with zero store install!
echo ---------------------------------------------------------------------
echo.

start http://localhost:5173
npm run dev -- --host 0.0.0.0 --port 5173

pause
