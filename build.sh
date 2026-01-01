#!/bin/bash

# 数据服务平台 - 前后端一体化打包脚本
# 运行: ./build.sh
# 输出: backend/target/data-service-platform.jar

set -e

echo "=========================================="
echo "  数据服务平台 - 前后端一体化打包"
echo "=========================================="

# 项目根目录
PROJECT_ROOT=$(cd "$(dirname "$0")" && pwd)
FRONTEND_DIR="$PROJECT_ROOT/frontend"
BACKEND_DIR="$PROJECT_ROOT/backend"
STATIC_DIR="$BACKEND_DIR/src/main/resources/static"

# 1. 构建前端
echo ""
echo "[1/4] 构建前端..."
cd "$FRONTEND_DIR"
npm run build
echo "✓ 前端构建完成"

# 2. 清理后端 static 目录
echo ""
echo "[2/4] 清理后端 static 目录..."
rm -rf "$STATIC_DIR"
mkdir -p "$STATIC_DIR"
echo "✓ 清理完成"

# 3. 复制前端构建产物到后端
echo ""
echo "[3/4] 复制前端文件到后端..."
cp -r "$FRONTEND_DIR/dist/"* "$STATIC_DIR/"
echo "✓ 复制完成"

# 4. 打包后端
echo ""
echo "[4/4] 打包后端 JAR..."
cd "$BACKEND_DIR"
mvn clean package -DskipTests -q

# 重命名输出文件
JAR_FILE=$(ls target/*.jar 2>/dev/null | grep -v original | head -1)
if [ -n "$JAR_FILE" ]; then
    mv "$JAR_FILE" "target/data-service-platform.jar"
fi

echo "✓ 打包完成"

echo ""
echo "=========================================="
echo "  打包成功！"
echo "=========================================="
echo ""
echo "输出文件: backend/target/data-service-platform.jar"
echo ""
echo "运行方式:"
echo "  java -jar backend/target/data-service-platform.jar"
echo ""
echo "访问地址:"
echo "  http://localhost:8080"
echo ""

