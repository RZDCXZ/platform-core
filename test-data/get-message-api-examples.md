# 查询消息详情接口测试示例

## 接口信息
- **接口名称**: getMessage
- **接口路由**: GET /push/v1/message/{messageId}
- **响应结构**: Message

## 测试场景

### 1. 成功获取消息详情
```bash
# 获取指定消息的详细信息
curl -X 'GET' 'http://localhost:9532/push/v1/message/68480b134e4749f79be4c4db' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq .
```

**期望响应**:
```json
{
  "project": {
    "createBy": "683fadd9a190b116dd776659",
    "projectKey": "6ce5323c-743d-440b-8dfb-31679c527670",
    "name": "吉林省鹏涛物流有限公司",
    "partner": "kikyoo33",
    "description": "Dolorem cattus vacuus volaticus socius caelum.",
    "icon": "https://avatars.githubusercontent.com/u/81639738",
    "status": "ENABLED",
    "createAt": "2025-06-04T07:10:52.089Z",
    "updateAt": "2025-06-04T07:10:52.089Z",
    "id": "683ff17cb606fc7483679387"
  },
  "title": "草稿消息测试",
  "tags": [],
  "recipient": [],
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
  "messageStatus": "DRAFT",
  "expiresAt": "2026-12-31T23:59:59.000Z",
  "createAt": "2025-06-10T10:38:11.611Z",
  "updateAt": "2025-06-10T10:38:11.611Z",
  "id": "68480b134e4749f79be4c4db"
}
```

### 2. 消息不存在错误 (404)
```bash
# 使用不存在的消息ID
curl -X 'GET' 'http://localhost:9532/push/v1/message/123456789012345678901234' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq .
```

**期望错误响应**:
```json
{
  "status": 404,
  "code": "MESSAGE_NOT_FOUND",
  "message": "Message with ID 123456789012345678901234 not found",
  "timestamp": "2025-06-10T12:41:00.705Z",
  "path": "/push/v1/message/123456789012345678901234"
}
```

### 3. 无效的MongoDB ObjectId格式 (400)
```bash
# 使用无效的ID格式
curl -X 'GET' 'http://localhost:9532/push/v1/message/invalid_id' \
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
  "timestamp": "2025-06-10T12:41:24.903Z",
  "path": "/push/v1/message/invalid_id"
}
```

## 测试验证

### 成功响应验证
1. **HTTP状态码**: 200 OK
2. **响应格式**: 单个Message对象
3. **Project Auto Populate**: project字段包含完整的项目信息对象
4. **完整字段**: 包含所有必要的消息字段
   - `project`: 完整项目对象
   - `title`: 消息标题  
   - `tags`: 标签数组
   - `recipient`: 收件人ID数组
   - `channelConfig`: 渠道配置数组
   - `statusSummary`: 状态统计
   - `messageStatus`: 消息状态
   - `expiresAt`: 过期时间
   - `scheduledAt`: 计划发送时间（可选）
   - `jobId`: 任务ID（可选）
   - `createAt`, `updateAt`, `id`: 通用字段

### 错误响应验证
1. **消息不存在**:
   - HTTP状态码: 404
   - 错误码: `MESSAGE_NOT_FOUND`
   - 错误信息: 包含具体的消息ID

2. **无效ID格式**:
   - HTTP状态码: 400  
   - 错误码: `CASTERROR`
   - 错误信息: MongoDB类型转换错误

## 使用场景

### 获取消息ID的方法
```bash
# 1. 从列表接口获取
curl -X 'GET' 'http://localhost:9532/push/v1/message?project=683ff17cb606fc7483679387' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq '.[0].id'

# 2. 从创建接口返回的响应中获取
# 创建消息后，响应中包含新创建的消息ID
```

### 批量获取消息详情
```bash
#!/bin/bash
# 获取项目下所有消息的详情
MESSAGE_IDS=$(curl -s -X 'GET' 'http://localhost:9532/push/v1/message?project=683ff17cb606fc7483679387' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq -r '.[].id')

for message_id in $MESSAGE_IDS; do
  echo "Getting details for message: $message_id"
  curl -X 'GET' "http://localhost:9532/push/v1/message/$message_id" \
    -H 'accept: application/json' \
    -H 'Authorization: Bearer {token}' | jq '.title'
done
```

## 性能测试
```bash
# 测试响应时间
time curl -X 'GET' 'http://localhost:9532/push/v1/message/68480b134e4749f79be4c4db' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' > /dev/null
```

## API对比

### getMessage vs listMessage
| 特性 | getMessage | listMessage |
|------|------------|-------------|
| **用途** | 获取单个消息详情 | 获取消息列表 |
| **路由** | GET /message/{messageId} | GET /message |
| **参数** | 路径参数messageId | 查询参数过滤 |
| **返回** | 单个Message对象 | Message数组 |
| **错误** | MESSAGE_NOT_FOUND (404) | 参数验证错误 (400) |
| **性能** | 精确查询，速度快 | 可能需要过滤，相对较慢 |

### 使用建议
- **获取特定消息**: 使用getMessage，更高效
- **浏览消息**: 使用listMessage，支持过滤
- **检查消息存在性**: 使用getMessage，404表示不存在 