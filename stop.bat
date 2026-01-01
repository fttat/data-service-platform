@echo off
chcp 65001 >nul
echo ========================================
echo   数据服务平台 - 停止脚本
echo ========================================
echo.

cd /d "%~dp0docker"
docker compose down

echo.
echo [信息] 服务已停止
echo.

pause

