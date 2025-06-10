# 查询消息列表接口测试示例

## 接口信息
- **接口名称**: listMessage
- **接口路由**: GET /push/v1/message
- **返回结构**: Message[]

## 测试场景

### 1. 查询所有消息
```bash
curl -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

### 2. 按项目ID过滤
```bash
curl -X 'GET' 'http://localhost:9532/push/v1/message?project=683ff17cb606fc7483679387' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

### 3. 按标题模糊搜索
```bash
curl -X 'GET' 'http://localhost:9532/push/v1/message?title=测试' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

### 4. 按消息状态过滤
```bash
# 查询草稿和待发送的消息
curl -X 'GET' 'http://localhost:9532/push/v1/message?messageStatus=DRAFT&messageStatus=PENDING' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

### 5. 按渠道类型过滤
```bash
# 查询邮件渠道的消息
curl -X 'GET' 'http://localhost:9532/push/v1/message?channelTypes=EMAIL' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'

# 查询SMS和邮件渠道的消息
curl -X 'GET' 'http://localhost:9532/push/v1/message?channelTypes=SMS&channelTypes=EMAIL' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

### 6. 按过期时间范围过滤
```bash
# 查询2026年内过期的消息
curl -X 'GET' 'http://localhost:9532/push/v1/message?expiresAt_gte=2026-01-01T00:00:00.000Z&expiresAt_lt=2027-01-01T00:00:00.000Z' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'

# 查询过期时间大于某个日期的消息
curl -X 'GET' 'http://localhost:9532/push/v1/message?expiresAt_gt=2025-12-31T00:00:00.000Z' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

### 7. 按计划发送时间范围过滤
```bash
# 查询计划在2025年12月发送的消息
curl -X 'GET' 'http://localhost:9532/push/v1/message?scheduledAt_gte=2025-12-01T00:00:00.000Z&scheduledAt_lt=2026-01-01T00:00:00.000Z' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

### 8. 按标签过滤
```bash
# 查询包含特定标签的消息
curl -X 'GET' 'http://localhost:9532/push/v1/message?tags=测试&tags=推送' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

### 9. 组合过滤条件
```bash
# 按项目+状态+渠道类型组合过滤
curl -X 'GET' 'http://localhost:9532/push/v1/message?project=683ff17cb606fc7483679387&messageStatus=PENDING&channelTypes=EMAIL' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'

# 复杂组合：项目+标题+状态+时间范围
curl -X 'GET' 'http://localhost:9532/push/v1/message?project=683ff17cb606fc7483679387&title=测试&messageStatus=PENDING&expiresAt_gte=2026-01-01T00:00:00.000Z' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
```

## 测试结果验证

### 响应格式验证
每个消息对象应包含以下字段：
- `project`: 完整的project对象（auto populate）
- `title`: 消息标题
- `tags`: 标签数组
- `recipient`: 收件人ID数组
- `channelConfig`: 渠道配置数组
- `statusSummary`: 状态统计信息
- `messageStatus`: 消息状态
- `expiresAt`: 过期时间
- `scheduledAt`: 计划发送时间（可选）
- `jobId`: 消息队列ID（可选，publish=true时存在）
- `createAt`, `updateAt`, `id`: 通用字段

### 过滤功能验证
1. **项目过滤**: 返回的所有消息都应属于指定项目
2. **标题搜索**: 返回的消息标题应包含搜索关键词（不区分大小写）
3. **状态过滤**: 返回的消息状态应在指定范围内
4. **渠道过滤**: 返回的消息的channelConfig应包含指定渠道类型
5. **时间范围**: 返回的消息时间应在指定范围内
6. **标签过滤**: 返回的消息应包含指定标签之一
7. **排序**: 消息应按创建时间倒序排列

## 性能测试
```bash
# 测试响应时间
time curl -X 'GET' 'http://localhost:9532/push/v1/message' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'

# 测试大数据量查询
curl -X 'GET' 'http://localhost:9532/push/v1/message?project=683ff17cb606fc7483679387' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}' | jq 'length'
```

## 错误测试
```bash
# 测试无效的MongoDB ID
curl -X 'GET' 'http://localhost:9532/push/v1/message?project=invalid_id' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'

# 测试无效的日期格式
curl -X 'GET' 'http://localhost:9532/push/v1/message?expiresAt_gte=invalid_date' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'

# 测试无效的枚举值
curl -X 'GET' 'http://localhost:9532/push/v1/message?messageStatus=INVALID_STATUS' \
  -H 'accept: application/json' \
  -H 'Authorization: Bearer {token}'
``` 