# 内容合规检查模块技术文档

## 概述

内容合规检查模块是一个基于 NestJS 的通用内容审核解决方案，用于对用户生成的文本和图片内容进行自动化合规检查。该模块采用模板方法模式和窗口聚合策略，提供高性能、可扩展的内容审核能力。

## 核心特性

- **统一的合规检查接口**：支持文本和图片内容检查
- **窗口聚合处理**：按时间或数量阈值批量处理任务，提升性能
- **分布式锁支持**：基于 Redis 的分布式锁确保数据一致性
- **灵活的结果存储**：支持自定义存储策略和 MinIO 对象存储
- **错误处理和重试**：完善的异常处理和自动重试机制
- **Mock 模式支持**：便于开发和测试环境使用

## 模块架构

```
packages/shared-module/src/compliance/
├── base-compliance.service.ts    # 基础合规服务（抽象类）
├── content-checker.ts           # 内容检查器
├── window-aggregator.ts         # 窗口聚合器
├── result-recorder.ts           # 结果记录器
├── types.ts                     # 类型定义
├── utils.ts                     # 工具函数
└── index.ts                     # 模块导出
```

### 核心组件

#### 1. BaseComplianceService（基础合规服务）

抽象基类，提供统一的合规检查流程和接口。子类只需实现特定业务逻辑：

```typescript
export abstract class BaseComplianceService<T> {
  // 抽象方法，子类必须实现
  protected abstract enqueueTasks(tasks: ComplianceCheckTask[], windowId: string): Promise<void>;
  protected abstract getResourceById(resourceId: string): Promise<T | null>;
  protected abstract updateResource(resourceId: string, updateData: any): Promise<void>;
}
```

#### 2. WindowAggregator（窗口聚合器）

负责将合规检查任务按窗口聚合，支持两种触发方式：
- **数量阈值**：当窗口内任务数达到上限时触发
- **时间阈值**：当窗口存在时间超过设定值时触发

#### 3. ContentChecker（内容检查器）

集成火山云内容安全 API，支持：
- 文本内容合规检查
- 图片内容合规检查
- 批量并发处理
- 自动重试机制

#### 4. ComplianceResultRecorder（结果记录器）

负责结果记录和存储：
- 结构化日志记录
- 批处理结果统计
- 支持自定义存储函数
- MinIO 对象存储集成

## 使用指南

### 1. 基本配置

#### 字段配置示例

```typescript
// 定义需要检查的字段配置
private static readonly COMPLIANCE_FIELD_CONFIGS: Record<string, FieldConfig> = {
  "title": {
    contentType: ContentType.TEXT,
    defaultContent: "内容违规",
    bizType: "PODS_NAME"
  },
  "description": {
    contentType: ContentType.TEXT,
    defaultContent: "内容违规",
    bizType: "PODS_DESCRIPTION"
  },
  "avatarUrl": {
    contentType: ContentType.IMAGE,
    defaultContent: "https://example.com/default-avatar.png",
    bizType: "PODS_AVATAR"
  }
};
```

#### 服务配置

```typescript
const config: BaseComplianceServiceConfig = {
  enabled: true,                              // 启用合规检查
  debug: false,                              // 调试模式
  serviceName: "PodComplianceService",       // 服务名称
  fieldConfigs: COMPLIANCE_FIELD_CONFIGS,    // 字段配置
  windowConfig: {
    maxTasks: 100,                           // 窗口最大任务数
    maxWindowTime: 60000,                    // 窗口最大存在时间（毫秒）
    redisKeyPrefix: "compliance:pod",        // Redis 键前缀
    windowKey: "pod"                         // 窗口键
  },
  contentCheckerConfig: {
    appId: "your-app-id",
    accountId: "your-account-id",
    accessKeyId: "your-access-key",
    accessSecretKey: "your-secret-key",
    useMock: false,                          // 是否使用 Mock 模式
    mockDelay: 500                           // Mock 延迟时间
  }
};
```

### 2. 实现合规服务

继承 `BaseComplianceService` 并实现抽象方法：

```typescript
@Injectable()
export class PodComplianceService extends BaseComplianceService<Pod> {
  
  constructor(
    @InjectQueue(JOB_COMPLIANCE_CHECK_POD) private readonly complianceQueue: Queue,
    @InjectModel(Pod.name) private readonly podModel: Model<Pod>,
    @Inject("REDIS_CLIENT") redisClient: RedisClientType
  ) {
    super(config, redisClient);
  }

  // 实现：将任务加入队列
  protected async enqueueTasks(tasks: ComplianceCheckTask[], windowId: string): Promise<void> {
    const data: BatchComplianceCheckData = { windowId, tasks };
    
    await this.complianceQueue.add(ACTION_COMPLIANCE_CHECK_POD, data, {
      priority: 10,
      delay: 0,
    });
  }

  // 实现：根据ID获取资源
  protected async getResourceById(resourceId: string): Promise<Pod | null> {
    return this.podModel.findById(resourceId).exec();
  }

  // 实现：更新资源
  protected async updateResource(resourceId: string, updateData: any): Promise<void> {
    await this.podModel.findByIdAndUpdate(resourceId, updateData).exec();
  }
}
```

### 3. 触发合规检查

在业务逻辑中调用合规检查：

```typescript
@Injectable()
export class PodService {
  constructor(private readonly podComplianceService: PodComplianceService) {}

  async createPod(createPodDto: CreatePodDto): Promise<Pod> {
    // 1. 创建资源
    const pod = await this.podModel.create(createPodDto);

    // 2. 触发合规检查
    await this.podComplianceService.triggerComplianceCheck(
      pod._id.toString(),
      createPodDto  // 提交的字段数据
    );

    return pod;
  }

  async updatePod(id: string, updatePodDto: UpdatePodDto): Promise<Pod> {
    // 1. 更新资源
    const pod = await this.podModel.findByIdAndUpdate(id, updatePodDto, { new: true });

    // 2. 触发合规检查（仅检查变更的字段）
    await this.podComplianceService.triggerComplianceCheck(id, updatePodDto);

    return pod;
  }
}
```

### 4. 队列处理器

实现 Bull 队列处理器来处理批量任务：

```typescript
@Processor(JOB_COMPLIANCE_CHECK_POD)
export class PodComplianceProcessor {
  constructor(private readonly podComplianceService: PodComplianceService) {}

  @Process(ACTION_COMPLIANCE_CHECK_POD)
  async processComplianceCheck(job: Job<BatchComplianceCheckData>) {
    const { tasks, windowId } = job.data;
    
    try {
      await this.podComplianceService.processBatchTasks(tasks, windowId);
    } catch (error) {
      // 错误处理
      throw error;
    }
  }
}
```

## 应用示例

项目中已有多个实际应用示例：

### 1. 用户合规检查（Auth 服务）
```typescript
// apps/auth/src/me/user-compliance.service.ts
export class UserComplianceService extends BaseComplianceService<User> {
  // 检查用户昵称、头像等字段
  private static readonly COMPLIANCE_FIELD_CONFIGS = {
    "nickname": { contentType: ContentType.TEXT, bizType: "USER_NICKNAME" },
    "avatarUrl": { contentType: ContentType.IMAGE, bizType: "USER_AVATAR" }
  };
}
```

### 2. Pod 合规检查（PAL 服务）
```typescript
// apps/pal/src/pod/pod-compliance.service.ts
export class PodComplianceService extends BaseComplianceService<Pod> {
  // 检查 Pod 标题等字段
  private static readonly COMPLIANCE_FIELD_CONFIGS = {
    "title": { contentType: ContentType.TEXT, bizType: "PODS_NAME" }
  };
}
```

### 3. 虚拟设备合规检查（PAL 服务）
```typescript
// apps/pal/src/virtual-device/virtual-device-compliance.service.ts
export class VirtualDeviceComplianceService extends BaseComplianceService<VirtualDevice> {
  // 检查虚拟设备的故事、子角色名称和头像
  private static readonly COMPLIANCE_FIELD_CONFIGS = {
    "story": { contentType: ContentType.TEXT, bizType: "VIRTUAL_DEVICES_STORY" },
    "child.name": { contentType: ContentType.TEXT, bizType: "VIRTUAL_DEVICES_CHILD_NAME" },
    "child.avatarUrl": { contentType: ContentType.IMAGE, bizType: "VIRTUAL_DEVICES_CHILD_AVATAR" }
  };
}
```

## 处理流程

### 1. 合规检查流程

```mermaid
sequenceDiagram
    participant Client as 客户端
    participant Service as 业务服务
    participant Compliance as 合规服务
    participant Aggregator as 窗口聚合器
    participant Queue as 任务队列
    participant Checker as 内容检查器
    participant Recorder as 结果记录器

    Client->>Service: 创建/更新资源
    Service->>Service: 保存资源到数据库
    Service->>Compliance: triggerComplianceCheck()
    Compliance->>Aggregator: addTask()
    
    alt 达到阈值
        Aggregator->>Queue: 加入批量任务
        Queue->>Compliance: processBatchTasks()
        Compliance->>Checker: checkFields()
        Checker->>Checker: 调用火山云API
        Checker-->>Compliance: 返回检查结果
        Compliance->>Recorder: recordResult()
        Compliance->>Service: updateResource() [如有违规内容]
    end
```

### 2. 窗口聚合策略

- **任务收集**：将合规检查任务按资源类型分组收集
- **阈值触发**：当窗口内任务数量或时间达到阈值时触发处理
- **批量处理**：将窗口内的所有任务批量提交给内容检查器
- **结果处理**：处理检查结果，更新违规内容为默认内容

### 3. 错误处理机制

- **重试策略**：API 调用失败时自动重试（指数退避）
- **错误分类**：区分临时性错误和永久性错误
- **降级处理**：在服务不可用时提供降级策略
- **监控告警**：记录详细的错误日志和统计信息

## 配置说明

### 环境变量配置

```bash
# 合规检查开关
COMPLIANCE_ENABLED=true

# 火山云配置
VOLC_APP_ID=your-app-id
VOLC_ACCOUNT_ID=your-account-id
VOLC_ACCESS_KEY_ID=your-access-key
VOLC_ACCESS_SECRET_KEY=your-secret-key

# 窗口配置
COMPLIANCE_WINDOW_MAX_TASKS=100
COMPLIANCE_WINDOW_MAX_TIME=60000

# Redis 配置
REDIS_HOST=localhost
REDIS_PORT=6379
```

### 设置文件配置

```typescript
export const settings = {
  compliance: {
    enabled: process.env.COMPLIANCE_ENABLED === 'true',
    debug: process.env.NODE_ENV === 'development',
    volc: {
      appId: process.env.VOLC_APP_ID,
      accountId: process.env.VOLC_ACCOUNT_ID,
      accessKeyId: process.env.VOLC_ACCESS_KEY_ID,
      secretKey: process.env.VOLC_ACCESS_SECRET_KEY,
    },
    window: {
      user: {
        maxResources: 100,
        maxWindowTime: 60000
      },
      pod: {
        maxResources: 100,
        maxWindowTime: 60000
      }
    }
  }
};
```

## 监控和调试

### 1. 日志级别

- **Debug**：详细的处理流程信息（开发环境）
- **Info**：关键业务事件
- **Warn**：警告信息（如配置缺失、数据异常）
- **Error**：错误和异常情况

### 2. 性能监控

监控关键指标：
- 合规检查成功率
- 平均处理时间
- 窗口触发频率
- API 调用成功率
- 队列积压情况

### 3. 调试功能

```typescript
// 启用 Mock 模式进行测试
const config: BaseComplianceServiceConfig = {
  contentCheckerConfig: {
    useMock: true,
    mockDelay: 500
  }
};

// 启用调试日志
const config: BaseComplianceServiceConfig = {
  debug: true
};
```

## 最佳实践

### 1. 性能优化

- **批量处理**：合理设置窗口大小和时间阈值
- **并发控制**：避免过多并发请求导致 API 限流
- **缓存策略**：对检查结果进行适当缓存
- **异步处理**：使用队列异步处理，避免阻塞主流程

### 2. 错误处理

- **优雅降级**：API 不可用时的降级策略
- **重试机制**：合理的重试次数和间隔
- **监控告警**：及时发现和处理异常情况
- **日志记录**：记录足够的上下文信息便于问题排查

### 3. 扩展性设计

- **模块化设计**：各组件职责单一，便于替换和扩展
- **配置驱动**：通过配置控制功能开关和参数
- **接口抽象**：便于集成不同的内容检查服务
- **插件机制**：支持自定义存储和处理逻辑

## 常见问题

### Q: 如何处理大批量历史数据的合规检查？

A: 可以使用 `HistoricalComplianceService`，它提供了专门的批量处理能力：

```typescript
// apps/pal/src/compliance/historical-compliance.service.ts
@Injectable()
export class HistoricalComplianceService {
  async processHistoricalData(collectionName: string, batchSize: number = 1000) {
    // 分批处理历史数据
  }
}
```

### Q: 如何自定义结果存储策略？

A: 通过实现自定义的批处理存储函数：

```typescript
protected getCustomBatchStoreFunction(): ((batchResult: BatchResult) => Promise<void>) | undefined {
  return async (batchResult: BatchResult) => {
    // 自定义存储逻辑
    await this.customStorage.save(batchResult);
  };
}
```

### Q: 如何处理 API 限流？

A: 内容检查器内置了重试机制和并发控制：

```typescript
// 调整并发数和重试配置
await this.contentChecker.checkFields(fields, {
  concurrency: 5,        // 降低并发数
  stopOnError: false     // 不要因单个错误停止
});
```

### Q: 如何支持新的内容类型？

A: 扩展 `ContentType` 枚举并在 `ContentChecker` 中添加相应的检查逻辑：

```typescript
export enum ContentType {
  TEXT = "text",
  IMAGE = "image",
  VIDEO = "video"  // 新增视频类型
}
```

## 版本历史

- **v1.0.0**: 初始版本，支持基本的文本和图片合规检查
- **v1.1.0**: 增加窗口聚合策略和批量处理能力
- **v1.2.0**: 支持分布式锁和 Mock 模式
- **v1.3.0**: 优化日志记录和错误处理机制

## 相关链接

- [火山云内容安全 API 文档](https://www.volcengine.com/docs/508/65713)
- [NestJS 官方文档](https://docs.nestjs.com/)
- [Bull 队列文档](https://github.com/OptimalBits/bull)
- [Redis 官方文档](https://redis.io/documentation)