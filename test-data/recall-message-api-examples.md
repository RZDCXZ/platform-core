# 撤回消息接口测试示例

## 接口信息
- **接口名称**: recallMessage
- **接口路由**: POST /push/v1/message/{messageId}/@recall
- **响应结构**: Message

## 测试场景

### 1. 成功撤回PENDING状态的消息
```bash
# 撤回PENDING状态的消息
curl -X 'POST' 'http://localhost:9532/push/v1/message/68480af74e4749f79be4c4d7/@recall' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ' | jq .
```

**期望成功响应**:
```json
{
  "id": "68480af74e4749f79be4c4d7",
  "project": {
    "id": "683ff17cb606fc7483679387",
    "name": "测试项目"
  },
  "title": "待撤回的消息",
  "messageStatus": "REVOKED",
  "channelConfig": [
    {
      "channelType": "EMAIL",
      "emailType": "NODEMAILER",
      "content": "测试邮件内容"
    }
  ],
  "statusSummary": {
    "recipientCount": 0,
    "sentCount": 0,
    "deliveredCount": 0,
    "readCount": 0,
    "failedCount": 0
  },
  "expiresAt": "2026-12-31T23:59:59.000Z",
  "createAt": "2025-01-09T12:30:00.000Z",
  "updateAt": "2025-01-09T12:35:00.000Z"
}
```

### 2. 成功撤回SENDING状态的消息
```bash
# 撤回SENDING状态的消息
curl -X 'POST' 'http://localhost:9532/push/v1/message/68480b134e4749f79be4c4da/@recall' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ' | jq .
```

**期望成功响应**:
```json
{
  "id": "68480b134e4749f79be4c4da",
  "project": {
    "id": "683ff17cb606fc7483679387", 
    "name": "测试项目"
  },
  "title": "发送中的消息",
  "messageStatus": "REVOKED",
  "channelConfig": [
    {
      "channelType": "SMS",
      "smsTemplateId": "SMS_123456",
      "signature": "测试签名"
    }
  ],
  "statusSummary": {
    "recipientCount": 10,
    "sentCount": 3,
    "deliveredCount": 0,
    "readCount": 0,
    "failedCount": 0
  },
  "expiresAt": "2026-12-31T23:59:59.000Z",
  "createAt": "2025-01-09T12:30:00.000Z",
  "updateAt": "2025-01-09T12:35:00.000Z"
}
```

### 3. 消息不存在错误 (404)
```bash
# 尝试撤回不存在的消息
curl -X 'POST' 'http://localhost:9532/push/v1/message/123456789012345678901234/@recall' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ' | jq .
```

**期望错误响应**:
```json
{
  "status": 404,
  "code": "MESSAGE_NOT_FOUND",
  "message": "Message with ID 123456789012345678901234 not found",
  "timestamp": "2025-01-09T12:35:15.333Z",
  "path": "/push/v1/message/123456789012345678901234/@recall"
}
```

### 4. 消息状态无效错误 (409)
```bash
# 尝试撤回DRAFT状态的消息（不允许）
curl -X 'POST' 'http://localhost:9532/push/v1/message/68480b134e4749f79be4c4db/@recall' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ' | jq .
```

**期望错误响应**:
```json
{
  "status": 409,
  "code": "MESSAGE_STATUS_INVALID",
  "message": "Cannot recall message with status DRAFT. Only PENDING or SENDING messages can be recalled.",
  "details": {
    "currentStatus": "DRAFT",
    "allowedStatuses": [
      "PENDING",
      "SENDING"
    ]
  },
  "timestamp": "2025-01-09T12:35:28.805Z",
  "path": "/push/v1/message/68480b134e4749f79be4c4db/@recall"
}
```

### 5. 尝试撤回已发送完成的消息 (409)
```bash
# 尝试撤回SENT状态的消息（不允许）
curl -X 'POST' 'http://localhost:9532/push/v1/message/68480b134e4749f79be4c4dc/@recall' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ' | jq .
```

**期望错误响应**:
```json
{
  "status": 409,
  "code": "MESSAGE_STATUS_INVALID",
  "message": "Cannot recall message with status SENT. Only PENDING or SENDING messages can be recalled.",
  "details": {
    "currentStatus": "SENT",
    "allowedStatuses": [
      "PENDING",
      "SENDING"
    ]
  },
  "timestamp": "2025-01-09T12:35:40.000Z",
  "path": "/push/v1/message/68480b134e4749f79be4c4dc/@recall"
}
```

### 6. 无效ID格式错误 (400)
```bash
# 使用无效的MongoDB ObjectId格式
curl -X 'POST' 'http://localhost:9532/push/v1/message/invalid_id/@recall' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ' | jq .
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
  "timestamp": "2025-01-09T12:35:50.000Z",
  "path": "/push/v1/message/invalid_id/@recall"
}
```

## 业务规则验证

### 可撤回的消息状态
只有以下状态的消息可以被撤回：
- **PENDING**: 待发送状态 - 消息尚未开始发送过程
- **SENDING**: 发送中状态 - 消息正在发送过程中，可以中止发送

### 不可撤回的消息状态
以下状态的消息不能被撤回（返回409错误）：
- **DRAFT**: 草稿状态 - 还未提交发送，无需撤回
- **SENT**: 已发送状态 - 发送已完成，无法撤回
- **FAILED**: 发送失败状态 - 已经失败，无需撤回
- **REVOKED**: 已撤回状态 - 已经是撤回状态
- **EXPIRED**: 已过期状态 - 已过期，无需撤回
- **DELETED**: 已删除状态 - 已删除，无需撤回

### 撤回操作结果
- 撤回成功后，消息状态变更为 **REVOKED**
- 撤回操作会更新 `updateAt` 时间戳
- 对于SENDING状态的消息，撤回可能会中断正在进行的发送任务

## 状态检查脚本
```bash
#!/bin/bash
# 检查消息状态并尝试撤回
MESSAGE_ID="$1"
TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ"

# 获取消息状态
STATUS=$(curl -s -X 'GET' "http://localhost:9532/push/v1/message/$MESSAGE_ID" \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | jq -r '.messageStatus')

echo "Message ID: $MESSAGE_ID"
echo "Current Status: $STATUS"

# 检查是否可撤回
case $STATUS in
  "PENDING"|"SENDING")
    echo "✅ Status allows recall. Attempting to recall..."
    curl -X 'POST' "http://localhost:9532/push/v1/message/$MESSAGE_ID/@recall" \
      -H 'accept: application/json' \
      -H "Authorization: Bearer $TOKEN" | jq .
    ;;
  "DRAFT"|"SENT"|"FAILED"|"REVOKED"|"EXPIRED"|"DELETED")
    echo "❌ Status does not allow recall. This will result in 409 error."
    echo "Trying anyway to demonstrate error response..."
    curl -X 'POST' "http://localhost:9532/push/v1/message/$MESSAGE_ID/@recall" \
      -H 'accept: application/json' \
      -H "Authorization: Bearer $TOKEN" | jq .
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

### 创建可撤回的消息（PENDING状态）
```bash
# 创建PENDING状态的消息
TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ"

curl -X 'POST' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Content-Type: application/json' \
  -d '{
    "projectId": "683ff17cb606fc7483679387",
    "title": "待撤回的消息",
    "channelConfig": [
      {
        "channelType": "EMAIL",
        "emailType": "NODEMAILER",
        "content": "这是一条测试消息，可以被撤回"
      }
    ],
    "publish": true,
    "expiresAt": "2026-12-31T23:59:59.000Z"
  }' | jq '{id: .id, status: .messageStatus, title: .title}'
```

### 查找不同状态的消息用于测试
```bash
TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ"

# 查找PENDING状态的消息（可撤回）
echo "=== PENDING状态的消息（可撤回）==="
curl -s -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq '.[] | select(.messageStatus == "PENDING") | {id: .id, title: .title, status: .messageStatus}'

# 查找SENDING状态的消息（可撤回）
echo "=== SENDING状态的消息（可撤回）==="
curl -s -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq '.[] | select(.messageStatus == "SENDING") | {id: .id, title: .title, status: .messageStatus}'

# 查找DRAFT状态的消息（不可撤回）
echo "=== DRAFT状态的消息（不可撤回）==="
curl -s -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq '.[] | select(.messageStatus == "DRAFT") | {id: .id, title: .title, status: .messageStatus}'

# 查找SENT状态的消息（不可撤回）
echo "=== SENT状态的消息（不可撤回）==="
curl -s -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq '.[] | select(.messageStatus == "SENT") | {id: .id, title: .title, status: .messageStatus}'
```

## 完整测试流程

### 批量撤回测试
```bash
#!/bin/bash
# 批量撤回所有PENDING和SENDING状态的消息
TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ"

# 获取可撤回的消息ID
PENDING_IDS=$(curl -s -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq -r '.[] | select(.messageStatus == "PENDING") | .id')

SENDING_IDS=$(curl -s -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq -r '.[] | select(.messageStatus == "SENDING") | .id')

echo "撤回PENDING状态的消息..."
for message_id in $PENDING_IDS; do
  echo "撤回消息: $message_id"
  curl -s -X 'POST' "http://localhost:9532/push/v1/message/$message_id/@recall" \
    -H 'accept: application/json' \
    -H "Authorization: Bearer $TOKEN" | \
    jq '{id: .id, oldStatus: "PENDING", newStatus: .messageStatus, title: .title}'
  echo "---"
done

echo "撤回SENDING状态的消息..."
for message_id in $SENDING_IDS; do
  echo "撤回消息: $message_id"
  curl -s -X 'POST' "http://localhost:9532/push/v1/message/$message_id/@recall" \
    -H 'accept: application/json' \
    -H "Authorization: Bearer $TOKEN" | \
    jq '{id: .id, oldStatus: "SENDING", newStatus: .messageStatus, title: .title}'
  echo "---"
done
```

## 错误情况测试总结

| 测试场景 | HTTP状态码 | 错误码 | 描述 |
|---------|-----------|--------|------|
| **成功撤回** | 200 | - | PENDING或SENDING状态撤回成功 |
| **消息不存在** | 404 | MESSAGE_NOT_FOUND | 消息ID不存在 |
| **状态无效** | 409 | MESSAGE_STATUS_INVALID | 消息状态不允许撤回 |
| **ID格式错误** | 400 | CASTERROR | MongoDB ObjectId格式无效 |

### 撤回后验证
```bash
# 撤回消息后验证状态变更
MESSAGE_ID="68480af74e4749f79be4c4d7"
TOKEN="eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJyb2xlcyI6WyJzeXM6c2VydmljZSIsInN5czpyb290Il0sIm5zIjoiaGFpdml2aS5jbiIsImlhdCI6MTc0OTUzNjc2NiwiZXhwIjoxNzQ5NjIzMTY2LCJzdWIiOiI2ODNmZWY3YmMwOGQ1OTg4OTRhN2MzMGEifQ.gXtXF_n_B3asFeQoMZwXMAqEBnUtlbK0asE2BFK8nVF5TMAOlxeFM8n3iYPw1OB8dnuswuddIfyGGXRT0likEn3XbhwUEcEmjiKpvoQCJjG67MO_wu0xcGLiNfgnBfhlD5-9K8pPDpHxSGoWAKv_M176ErHDzwzjJpuzPYboWEQ"

echo "撤回前的消息状态:"
curl -s -X 'GET' "http://localhost:9532/push/v1/message/$MESSAGE_ID" \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq '{id: .id, status: .messageStatus, updateAt: .updateAt}'

echo "执行撤回操作:"
curl -s -X 'POST' "http://localhost:9532/push/v1/message/$MESSAGE_ID/@recall" \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq '{id: .id, status: .messageStatus, updateAt: .updateAt}'

echo "撤回后的消息状态:"
curl -s -X 'GET' "http://localhost:9532/push/v1/message/$MESSAGE_ID" \
  -H 'accept: application/json' \
  -H "Authorization: Bearer $TOKEN" | \
  jq '{id: .id, status: .messageStatus, updateAt: .updateAt}'
``` 