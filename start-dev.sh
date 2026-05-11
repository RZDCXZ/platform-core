#!/bin/bash

# ============================================
# Haivivi 本地开发环境快速启动脚本
# ============================================

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"

echo "🚀 启动开发环境..."

# 健康检查函数（不因连接失败而中断脚本）
health_check() {
  local port=$1 prefix=$2
  curl --noproxy '*' -s -o /dev/null -w "%{http_code}" "http://localhost:$port/$prefix/v1/hello" 2>/dev/null || echo "000"
}

# 1. 启动 Docker 基础设施
echo "📦 启动 Docker 容器..."
docker-compose up -d
echo "✅ Docker 就绪"

# 2. 启动后端服务（按依赖顺序）
for svc_port in "auth:9527" "aiot:9528" "pal:9529" "pms:9530" "portal:9531" "push:9532" "palgear:9533" "palapp:9534"; do
  svc=$(echo $svc_port | cut -d: -f1)
  port=$(echo $svc_port | cut -d: -f2)
  echo "🔧 启动 $svc (:$port)..."
  cd "$SCRIPT_DIR/apps/$svc"
  PORT=$port NODE_ENV=development nohup npx ts-node -r tsconfig-paths/register src/main.ts > /tmp/$svc.log 2>&1 &
  cd "$SCRIPT_DIR"
  sleep 8
  # 等待服务就绪，最多等 30 秒
  for i in $(seq 1 15); do
    code=$(health_check "$port" "$svc")
    if [ "$code" = "200" ]; then
      echo "  ✅ $svc 就绪"
      break
    fi
    [ "$i" -gt 10 ] && echo "  ⚠️  $svc 未就绪（HTTP $code），继续..."
    sleep 2
  done
done

# 3. 初始化预设数据
echo "🔑 初始化预设数据..."
curl --noproxy '*' -s -o /dev/null -X POST http://localhost:9527/auth/v1/init -H "Content-Type: application/json" || true
echo "✅ 初始化完成"

# 4. 赋予 admin 全部角色权限
echo "👤 设置 admin 全部权限..."
TOKEN=$(curl --noproxy '*' -s http://localhost:9527/auth/v1/me/@refresh \
  -H "Content-Type: application/json" \
  -d '{"key":"root-session-key"}' 2>/dev/null | python3 -c "import sys,json; print(json.load(sys.stdin).get('token',''))" 2>/dev/null || echo "")
ADMIN_ID=$(curl --noproxy '*' -s http://localhost:9527/auth/v1/users \
  -H "Authorization: Bearer $TOKEN" 2>/dev/null | python3 -c "import sys,json; users=json.load(sys.stdin); print([u['id'] for u in users if u['username']=='admin'][0])" 2>/dev/null || echo "")

if [ -n "$ADMIN_ID" ]; then
  ALL_ROLES='["biz:user","biz:bubblepal-user","sys:root","sys:service","sys:pal-admin","sys:palgear-admin","sys:pms-admin","biz:bubblepal-csr","biz:work-report-admin","biz:work-report-viewer","biz:www-editor","biz:work-stock-admin","biz:work-stock-viewer","biz:work-stock-editor","biz:pal-editor","biz:resource-editor","biz:portal:editor","biz:portal:viewer","pt:hvv.pwc:admin","pt:hvv.pwc:editor","pt:hvv.pwc:viewer","pt:hvv.pm:admin","pt:hvv.pm:editor","pt:hvv.pm:viewer","pt:hvv.pp:admin","pt:hvv.pp:editor","pt:hvv.pp:viewer","pt:hvv.rm:admin","pt:hvv.rm:editor","pt:hvv.rm:viewer","pt:hvv.sm:admin","pt:hvv.sm:editor","pt:hvv.sm:viewer","pt:hvv.sm:erp-op","pt:hvv.sl:admin","pt:hvv.sl:editor","pt:hvv.sl:viewer","pt:hvv.sl:cs","pt:hvv.dcpam:admin","pt:hvv.dcpam:editor","pt:hvv.dcpam:viewer","pt:hvv.dcps:admin","pt:hvv.dcps:editor","pt:hvv.dcps:viewer","pt:hvv.dce:admin","pt:hvv.dce:editor","pt:hvv.dce:viewer","pt:hvv.cdcc:admin","pt:hvv.cdcc:editor","pt:hvv.cdcc:viewer","pt:hvv.dsppm:admin","pt:hvv.dsppm:editor","pt:hvv.dsppm:viewer","sys:manufacturer-bot","pt:hvv.dca:viewer","pt:hvv.dca:editor","pt:hvv.dca:admin","pt:hvv.dlm:viewer","pt:hvv.dlm:editor","pt:hvv.dlm:admin","pt:hvv.rpc:viewer","pt:hvv.rpc:editor","pt:hvv.rpc:admin","pt:hvv.mpm:admin","pt:hvv.mpm:editor","pt:hvv.mpm:viewer","pt:hvv.owc:admin","pt:hvv.owc:editor","pt:hvv.owc:viewer","pt:hvv.mm:admin","pt:hvv.mm:editor","pt:hvv.mm:viewer","pt:hvv.cpb:admin","pt:hvv.cpb:editor","pt:hvv.cpb:viewer","pt:hvv.apc:admin","pt:hvv.apc:editor","pt:hvv.apc:viewer","pt:hvv.bm:admin","pt:hvv.bm:editor","pt:hvv.bm:viewer","pt:hvv.cf:admin","pt:hvv.cf:editor","pt:hvv.cf:viewer","pt:hvv.rcm:admin","pt:hvv.rcm:editor","pt:hvv.rcm:viewer","pt:hvv.am:admin","pt:hvv.am:editor","pt:hvv.am:viewer","pt:hvv.um:admin","pt:hvv.um:editor","pt:hvv.um:viewer","pt:hvv.ach:admin","pt:hvv.ach:editor","pt:hvv.ach:viewer","pt:hvv.fm:admin","pt:hvv.fm:editor","pt:hvv.fm:viewer"]'
  curl --noproxy '*' -s -X PATCH "http://localhost:9527/auth/v1/users/$ADMIN_ID" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -d "{\"roles\": $ALL_ROLES}" > /dev/null || true
  echo "✅ admin 权限已设置（$ADMIN_ID）"
else
  echo "⚠️  跳过 admin 权限设置（auth 未就绪）"
fi

# 5. 启动前端应用
echo ""
echo "🌐 启动前端应用..."

for fe_info in "portal-web:3000:@haivivi/portal-web" "www-web:3001:@haivivi/www-web" "www-com:3002:@haivivi/www-com"; do
  IFS=: read -r name port pkg <<< "$fe_info"
  echo "  🔧 启动 $name (:$port)..."
  PORT=$port pnpm dev --filter "$pkg" > "/tmp/$name.log" 2>&1 &
  sleep 6
done

echo ""
echo "🎉 开发环境就绪！"
echo ""
echo "  前端应用:"
echo "    portal-web（合作伙伴后台）: http://localhost:3000"
echo "    www-web（国内官网）      : http://localhost:3001"
echo "    www-com（海外官网）      : http://localhost:3002"
echo ""
echo "  登录账号: admin@haivivi.cn / Hai12345"
echo "  Swagger:  http://localhost:9527/auth/v1/openapi (admin/Hai12345)"
echo ""
echo "📝 关闭环境: ./stop-dev.sh"