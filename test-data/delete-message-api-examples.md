# 删除消息接口测试示例

## 接口信息
- **接口名称**: deleteMessage
- **接口路由**: DELETE /push/v1/message/{messageId}
- **响应结构**: 无（204 No Content）

## 测试场景

### 1. 成功删除消息
```bash
# 删除DRAFT状态的消息
curl -X 'DELETE' 'http://localhost:9532/push/v1/message/68480b134e4749f79be4c4db' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' -v
```

**期望响应**:
- HTTP状态码: 200 OK（或204 No Content）
- 响应体: 空

**验证删除成功**:
```bash
# 尝试获取已删除的消息，应返回404
curl -X 'GET' 'http://localhost:9532/push/v1/message/68480b134e4749f79be4c4db' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq .
```

### 2. 消息状态无效错误 (409)
```bash
# 尝试删除PENDING状态的消息
curl -X 'DELETE' 'http://localhost:9532/push/v1/message/68480af74e4749f79be4c4d7' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq .
```

**期望错误响应**:
```json
{
  "status": 409,
  "code": "MESSAGE_STATUS_INVALID",
  "message": "Cannot delete message with status PENDING. Only DRAFT, FAILED, or EXPIRED messages can be deleted.",
  "details": {
    "currentStatus": "PENDING",
    "allowedStatuses": [
      "DRAFT",
      "FAILED", 
      "EXPIRED"
    ]
  },
  "timestamp": "2025-06-10T12:48:15.333Z",
  "path": "/push/v1/message/68480af74e4749f79be4c4d7"
}
```

### 3. 消息不存在错误 (404)
```bash
# 尝试删除不存在的消息
curl -X 'DELETE' 'http://localhost:9532/push/v1/message/123456789012345678901234' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq .
```

**期望错误响应**:
```json
{
  "status": 404,
  "code": "MESSAGE_NOT_FOUND",
  "message": "Message with ID 123456789012345678901234 not found",
  "timestamp": "2025-06-10T12:48:28.805Z",
  "path": "/push/v1/message/123456789012345678901234"
}
```

### 4. 无效ID格式错误 (400)
```bash
# 使用无效的MongoDB ObjectId格式
curl -X 'DELETE' 'http://localhost:9532/push/v1/message/invalid_id' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq .
```

**期望错误响应**:
```json
{
  "status": 400,
  "code": "CASTERROR",
  "message": "Cast to ObjectId failed for value \"invalid_id\" (type string) at path \"_id\" for model \"Message\"",
  "details": [
    {
      "message": "Cast to ObjectId failed for value \"invalid_id\" (type string) at path \"_id\" for model \"Message\"",
      "field": "_id"
    }
  ],
  "timestamp": "2025-06-10T12:48:40.000Z",
  "path": "/push/v1/message/invalid_id"
}
```

## 业务规则验证

### 可删除的消息状态
只有以下状态的消息可以被删除：
- **DRAFT**: 草稿状态
- **FAILED**: 发送失败状态
- **EXPIRED**: 已过期状态

### 不可删除的消息状态
以下状态的消息不能被删除（返回409错误）：
- **PENDING**: 待发送状态
- **SENDING**: 发送中状态
- **SENT**: 已发送状态
- **REVOKED**: 已撤回状态

### 状态检查脚本
```bash
#!/bin/bash
# 检查消息状态并尝试删除
MESSAGE_ID="$1"

# 获取消息状态
STATUS=$(curl -s -X 'GET' "http://localhost:9532/push/v1/message/$MESSAGE_ID" \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq -r '.messageStatus')

echo "Message ID: $MESSAGE_ID"
echo "Current Status: $STATUS"

# 检查是否可删除
case $STATUS in
  "DRAFT"|"FAILED"|"EXPIRED")
    echo "✅ Status allows deletion. Attempting to delete..."
    curl -X 'DELETE' "http://localhost:9532/push/v1/message/$MESSAGE_ID" \
      -H 'accept: application/json' \
      -H 'Authorization: Bearer {token}' -v
    ;;
  "PENDING"|"SENDING"|"SENT"|"REVOKED")
    echo "❌ Status does not allow deletion. This will result in 409 error."
    ;;
  "null")
    echo "❌ Message not found. This will result in 404 error."
    ;;
  *)
    echo "⚠️  Unknown status: $STATUS"
    ;;
esac
```

## 测试数据准备

### 创建可删除的消息
```bash
# 创建DRAFT状态的消息
curl -X 'POST' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' \
  -H 'Content-Type: application/json' \
  -d '{
    "projectId": "683ff17cb606fc7483679387",
    "title": "待删除的草稿消息",
    "channelConfig": [
      {
        "channelType": "EMAIL",
        "emailType": "NODEMAILER",
        "content": "测试邮件内容"
      }
    ],
    "publish": false,
    "expiresAt": "2026-12-31T23:59:59.000Z"
  }' | jq '.id'
```

### 查找不同状态的消息
```bash
# 查找DRAFT状态的消息
curl -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | \
  jq '.[] | select(.messageStatus == "DRAFT") | {id: .id, title: .title, status: .messageStatus}'

# 查找PENDING状态的消息  
curl -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | \
  jq '.[] | select(.messageStatus == "PENDING") | {id: .id, title: .title, status: .messageStatus}'
```

## 错误处理测试

### 批量删除测试
```bash
#!/bin/bash
# 批量删除所有DRAFT状态的消息
DRAFT_IDS=$(curl -s -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | \
  jq -r '.[] | select(.messageStatus == "DRAFT") | .id')

for message_id in $DRAFT_IDS; do
  echo "Deleting message: $message_id"
  curl -X 'DELETE' "http://localhost:9532/push/v1/message/$message_id" \
    -H 'accept: application/json' \
    -H 'Authorization: Bearer {token}' -w "%{http_code}\n" -o /dev/null -s
done
```

## 安全注意事项

### 权限验证
- 确保用户有删除消息的权限
- 可能需要验证消息所属项目的权限

### 数据完整性
- 删除消息后，相关的发送记录可能需要保留用于审计
- 考虑软删除而非硬删除

### 并发控制
- 防止同时删除同一条消息
- 防止在发送过程中删除消息

## 性能测试
```bash
# 测试删除操作的响应时间
time curl -X 'DELETE' 'http://localhost:9532/push/v1/message/{messageId}' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' > /dev/null
```

## API规范对比

| 特性 | 规范要求 | 当前实现 | 状态 |
|------|----------|----------|------|
| **HTTP方法** | DELETE | DELETE | ✅ 符合 |
| **路径参数** | {messageId} | {messageId} | ✅ 符合 |
| **成功响应** | 无内容 | 200 OK | ⚠️ 建议204 |
| **404错误** | MESSAGE_NOT_FOUND | MESSAGE_NOT_FOUND | ✅ 符合 |
| **409错误** | MESSAGE_STATUS_INVALID | MESSAGE_STATUS_INVALID | ✅ 符合 |
| **状态限制** | DRAFT,FAILED,EXPIRED | DRAFT,FAILED,EXPIRED | ✅ 符合 | 