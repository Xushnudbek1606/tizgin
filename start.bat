@echo off
chcp 65001 >nul
title TIZGIN - Kommunal Nazorat Platformasi
cd /d "%~dp0"

echo ============================================================
echo   TIZGIN - GovTech Kommunal Nazorat Veb-Platformasi
echo   Loyiha rahbari: Ernazarov Xushnudbek
echo ============================================================
echo.

where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [XATO] Node.js topilmadi! Iltimos, https://nodejs.org saytidan Node.js ornating.
    pause
    exit /b 1
)

if not exist "node_modules\" (
    echo [1/2] Kerakli paketlar ornatilmoqda ^(npm install^)...
    call npm install
    if %errorlevel% neq 0 (
        echo [XATO] Paketlarni ornatishda xatolik yuz berdi!
        pause
        exit /b 1
    )
)

echo [ISHGA TUSHMOQDA] Lokal veb-server yoqilmoqda...
echo Sayt manzili: http://localhost:5173
echo Serverni toxtatish uchun Ctrl+C bosing yoki oynani yoping.
echo.

if "%~1"=="--no-open" (
    call npm run dev
) else (
    call npm run dev -- --open
)

if %errorlevel% neq 0 (
    echo.
    echo [DIQQAT] Server toxtadi.
    pause
)
