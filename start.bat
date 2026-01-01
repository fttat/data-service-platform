@echo off
chcp 65001 >nul
echo ========================================
echo   数据服务平台 - 启动脚本
echo ========================================
echo.

echo [1/3] 启动 Docker 容器 (MySQL + Redis)...
cd /d "%~dp0docker"
docker compose up -d

if errorlevel 1 (
    echo [错误] Docker 容器启动失败
    pause
    exit /b 1
)

echo.
echo [2/3] 等待数据库初始化 (30秒)...
timeout /t 30 /nobreak >nul

echo.
echo ========================================
echo   服务启动成功!
echo ========================================
echo.
echo   MySQL: localhost:3307
echo     用户: dsp_user / dsp123456
echo     数据库: data_service_platform
echo.
echo   Redis: localhost:6380
echo.
echo   后端启动命令:
echo     cd backend
echo     mvn spring-boot:run
echo.
echo   前端启动命令:
echo     cd frontend
echo     npm install
echo     npm run dev
echo.
echo   前端访问: http://localhost:3000
echo   API文档: http://localhost:8080/api/doc.html
echo ========================================
echo.

pause

