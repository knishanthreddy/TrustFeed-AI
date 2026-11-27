@echo off
title TrustFeed AI - Standalone Android APK Builder
color 0E
cls

echo =====================================================================
echo           TRUSTFEED AI - STANDALONE ANDROID APK BUILDER
echo =====================================================================
echo.
echo This will generate a standalone .apk file that can be installed
echo directly on any Android smartphone without requiring Expo Go.
echo.
cd /d "%~dp0trustfeed-ai"

echo [1/2] Verifying dependencies and build profile...
echo Building Android Preview APK via EAS Build Cloud...
echo (You will be prompted to log in to your free Expo account if not already logged in)
echo.

npx eas-cli build -p android --profile preview

echo.
echo =====================================================================
echo Build command finished. When complete, download the APK link from
echo your Expo dashboard and install it directly on your phone!
echo =====================================================================
pause
