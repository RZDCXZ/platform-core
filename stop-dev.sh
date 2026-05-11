#!/bin/bash

echo "🛑 关闭开发环境..."

# 关闭后端和前端进程
pkill -f "ts-node.*apps/" 2>/dev/null
pkill -f "next-server" 2>/dev/null
pkill -f "next.*dev" 2>/dev/null
echo "✅ 服务进程已关闭"

read -p "是否关闭 Docker 容器？(y/n): " DOCKER_DOWN
if [ "$DOCKER_DOWN" = "y" ]; then
  docker-compose down
  echo "✅ Docker 容器已关闭"
fi

echo "👋 已关闭"