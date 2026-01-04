# 虚拟设备权限拦截器

## 概述

`VirtualDevicePermissionInterceptor` 是专门为虚拟设备模块设计的 NestJS 拦截器，配合 `@VirtualDevicePermissionCheck` 装饰器使用，用于自动检查返回的 `PalAppVirtualDevice` 实体的资源权限。它支持多层级的 Scope 权限控制（角色级、设备系列级、命名空间级、用户级、虚拟设备级、物理设备级），通过"或"逻辑合并多个 Scope 的权限，灵活过滤没有权限访问的资源字段（如 `voiceId`、`podcastId`、`chatTopicId`、`playlistId` 等）。

## 功能特性

1. **专用于虚拟设备**: 只在虚拟设备模块内使用，代码位置更加合理
2. **基于实体结构**: 专门检查 `PalAppVirtualDevice` 实体结构，而不是简单的字段匹配
3. **装饰器配置**: 通过 `@VirtualDevicePermissionCheck` 装饰器指定数据路径和配置选项
4. **自动全局应用**: 拦截器在虚拟设备模块级别注册，无需手动添加 `@UseInterceptors`
5. **智能数据定位**: 支持通过 `dataPath` 参数指定返回数据中 `PalAppVirtualDevice` 的位置
6. **多层级 Scope 支持**: 支持 6 种 Scope 层级（CHARACTER、DEVICE_SERIES_CODE、USER_SCOPE、USER、VIRTUAL_DEVICE、DEVICE）
7. **灵活的权限合并**: 使用"或"逻辑合并多个 Scope 的权限，任一 Scope 允许即可访问
8. **自动权限检查**: 拦截器会自动识别返回数据中的 `PalAppVirtualDevice` 对象并进行权限检查
9. **批量优化**: 支持批量权限检查，避免重复的 API 调用
10. **多 Scope 并行查询**: 同时查询所有 Scope 的权限，提高查询效率
11. **Redis 缓存**: 支持多层级 Scope 的权限缓存和播放列表映射缓存
12. **播放列表处理**: 特殊处理播放列表权限检查，通过专辑 ID 进行权限验证
13. **错误处理**: 在权限检查失败时保持原有字段值，确保系统稳定性

## 文件结构

```
src/virtual-device/
├── decorators/
│   └── virtual-device-permission-check.decorator.ts  # 装饰器定义
├── interceptors/
│   └── virtual-device-permission.interceptor.ts      # 拦截器实现
├── virtual-device.module.ts                          # 模块配置（全局注册拦截器）
└── virtual-device.controller.ts                      # 使用装饰器的控制器
```

## 系统架构

### 整体架构

```
┌─────────────────────────────────────────────────────────────────────┐
│                      应用层 (Application Layer)                      │
├─────────────────────────────────────────────────────────────────────┤
│  VirtualDeviceController  │  PodController  │  Other Controllers    │
│  @VirtualDevicePermissionCheck()            │                       │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     拦截器层 (Interceptor Layer)                      │
├─────────────────────────────────────────────────────────────────────┤
│              VirtualDevicePermissionInterceptor                     │
│  • 装饰器检测与配置解析                                                 │
│  • 数据路径处理与虚拟设备识别                                           │
│  • 批量权限检查与字段过滤                                               │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    权限服务层 (Permission Layer)                      │
├─────────────────────────────────────────────────────────────────────┤
│                    PAL SDK (listAccessPolicy)                       │
│  • 访问策略查询 (Access Policy Query)                                │
│  • 资源权限验证 (Resource Permission Verification)                   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                      数据处理层 (Data Layer)                          │
├─────────────────────────────────────────────────────────────────────┤
│  字段过滤 (Field Filtering)  │  批量处理 (Batch Processing)          │
│  • voiceId 过滤             │  • 多 Scope 并行处理                    │
│  • podcastId 过滤           │  • 播放列表批量获取                      │
│  • chatTopicId 过滤         │  • 资源权限批量验证                      │
│  • playlistId 过滤          │  • Scope 去重优化                       │
└─────────────────────────────────────────────────────────────────────┘
```

### 核心组件

#### 1. 装饰器 (Decorator)

- **文件位置**: `src/virtual-device/decorators/virtual-device-permission-check.decorator.ts`
- **核心功能**: 标记需要权限检查的控制器方法，配置数据路径
- **配置选项**: 支持单个或多个 `dataPath` 配置

#### 2. 拦截器 (Interceptor)

- **文件位置**: `src/virtual-device/interceptors/virtual-device-permission.interceptor.ts`
- **核心功能**: 实际执行权限检查和字段过滤逻辑
- **处理流程**: 装饰器检测 → 数据定位 → 权限查询 → 字段过滤

#### 3. 模块注册 (Module Registration)

- **文件位置**: `src/virtual-device/virtual-device.module.ts`
- **核心功能**: 全局注册拦截器，自动应用到模块内所有控制器
- **注册方式**: 使用 `APP_INTERCEPTOR` token 实现全局注册

## 使用方法

### 1. 基本用法

只需要添加 `@VirtualDevicePermissionCheck` 装饰器即可：

```typescript
import { VirtualDevicePermissionCheck } from "./decorators/virtual-device-permission-check.decorator";

@Controller("virtual-devices")
export class VirtualDeviceController {
  // 检查整个返回的 PalAppVirtualDevice
  @Get(":id")
  @VirtualDevicePermissionCheck()
  async get(@Param("id") id: string): Promise<PalAppVirtualDevice> {
    return this.virtualDeviceService.get(id);
  }

  // 检查 PalAppVirtualDevice 数组形式的返回数据
  @Get()
  @VirtualDevicePermissionCheck()
  async list(): Promise<PalAppVirtualDevice[]> {
    const { list } = await this.virtualDeviceService.list();
    return list; // 直接返回数组
  }
}
```

### 2. 指定数据路径

```typescript
@Controller("virtual-devices")
export class VirtualDeviceController {
  // 检查返回数据的 list 字段中的 PalAppVirtualDevice 数组
  @Get("complex-data")
  @VirtualDevicePermissionCheck({ dataPath: "list" })
  async getComplexData() {
    const result = await this.virtualDeviceService.getComplexData();
    return {
      total: result.count,
      list: result.items, // 这个 list 中的 PalAppVirtualDevice 会被检查权限
      metadata: result.meta,
    };
  }

  // 检查深层嵌套数据中的 PalAppVirtualDevice
  @Get("nested-data")
  @VirtualDevicePermissionCheck({ dataPath: "result.data.virtualDevices" })
  async getNestedData() {
    return {
      success: true,
      result: {
        data: {
          virtualDevices: await this.virtualDeviceService.list(), // 这些 PalAppVirtualDevice 会被检查权限
        },
      },
    };
  }
}
```

### 3. 当前实际应用

在虚拟设备控制器中的使用示例：

```typescript
@Controller("virtual-devices")
export class VirtualDeviceController {
  @Get()
  @VirtualDevicePermissionCheck()
  async list() {
    const { list } = await this.virtualDeviceService.list();
    return list;
  }

  @Get(":id")
  @VirtualDevicePermissionCheck()
  async get(@Param("id") id: string) {
    return this.virtualDeviceService.get(id);
  }

  @Patch(":id")
  @VirtualDevicePermissionCheck()
  async update(@Param("id") id: string, @Body() dto: UpdateDto) {
    return this.virtualDeviceService.update(id, dto);
  }

  @Get(":id/logs")
  @VirtualDevicePermissionCheck()
  async getLogs(@Param("id") id: string) {
    const { list } = await this.virtualDeviceService.getLogs(id);
    return list; // PalAppVirtualDeviceLog 也支持权限检查
  }
}
```

## 应用场景详解

### 场景 1: 虚拟设备基础 CRUD 操作

**使用方式**: 直接在方法上添加装饰器，不需要指定 dataPath

```typescript
@Controller("virtual-devices")
export class VirtualDeviceController {
  // 创建虚拟设备
  @Post()
  @VirtualDevicePermissionCheck()
  async create(@Body() dto: CreateVirtualDeviceDto) {
    return this.virtualDeviceService.create(dto);
  }

  // 获取虚拟设备列表
  @Get()
  @VirtualDevicePermissionCheck()
  async list(@Query() query: ListVirtualDeviceQuery) {
    const { list } = await this.virtualDeviceService.list(query);
    return list;
  }

  // 获取单个虚拟设备
  @Get(":virtualDeviceId")
  @VirtualDevicePermissionCheck()
  async get(@Param("virtualDeviceId") id: string) {
    return this.virtualDeviceService.get(id);
  }

  // 更新虚拟设备
  @Patch(":virtualDeviceId")
  @VirtualDevicePermissionCheck()
  async update(
    @Param("virtualDeviceId") id: string,
    @Body() dto: UpdateVirtualDeviceDto,
  ) {
    return this.virtualDeviceService.update(id, dto);
  }

  // 切换聊天模式
  @Post(":virtualDeviceId/@changeChatMode")
  @VirtualDevicePermissionCheck()
  async changeChatMode(
    @Param("virtualDeviceId") id: string,
    @Body() dto: ChangeChatModeDto,
  ) {
    return this.virtualDeviceService.changeChatMode(id, dto);
  }
}
```

### 场景 2: 嵌套数据中的虚拟设备权限检查

**使用方式**: 使用 `dataPath` 指定嵌套对象路径

```typescript
@Controller("virtual-devices")
export class VirtualDeviceController {
  // 获取报告列表（检查报告中的 virtualDevice 字段）
  @Get(":virtualDeviceId/reports")
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  async listReports(@Param("virtualDeviceId") id: string) {
    // 返回结构: { virtualDevice: PalAppVirtualDevice, ... }
    return this.reportService.list(id);
  }

  // 获取单个报告
  @Get(":virtualDeviceId/reports/:reportId")
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  async getReport(
    @Param("virtualDeviceId") vdId: string,
    @Param("reportId") reportId: string,
  ) {
    return this.reportService.get(vdId, reportId);
  }

  // 获取成就进度列表（检查成就进度中的 virtualDevice 字段）
  @Get(":virtualDeviceId/achievements")
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  async listAchievementProgress(@Param("virtualDeviceId") id: string) {
    return this.achievementService.listProgress(id);
  }

  // 获取单个成就进度
  @Get(":virtualDeviceId/achievements/:achievementProgressId")
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  async getAchievementProgress(
    @Param("virtualDeviceId") vdId: string,
    @Param("achievementProgressId") progressId: string,
  ) {
    return this.achievementService.getProgress(vdId, progressId);
  }
}
```

### 场景 3: 泡泡屋复杂多路径权限检查

**使用方式**: 使用数组形式的 `dataPath` 检查多个嵌套路径

```typescript
@Controller("virtual-devices/:virtualDeviceId")
export class PodController {
  // 泡泡屋基础操作 - 检查三个路径的虚拟设备
  // owner: 泡泡屋所有者的虚拟设备
  // me.virtualDevice: 当前用户的虚拟设备
  // me.inviter: 邀请者的虚拟设备
  @Post("pods")
  @VirtualDevicePermissionCheck({
    dataPath: ["owner", "me.virtualDevice", "me.inviter"],
  })
  async create(
    @Param("virtualDeviceId") vdId: string,
    @Body() dto: CreatePodDto,
  ) {
    return this.podService.create(vdId, dto);
  }

  @Get("pods")
  @VirtualDevicePermissionCheck({
    dataPath: ["owner", "me.virtualDevice", "me.inviter"],
  })
  async list(@Param("virtualDeviceId") vdId: string) {
    return this.podService.list(vdId);
  }

  @Get("pods/:searchCriteria")
  @VirtualDevicePermissionCheck({
    dataPath: ["owner", "me.virtualDevice", "me.inviter"],
  })
  async getDetail(
    @Param("virtualDeviceId") vdId: string,
    @Param("searchCriteria") criteria: string,
  ) {
    return this.podService.getDetail(vdId, criteria);
  }

  // 成员管理 - 检查两个路径的虚拟设备
  // virtualDevice: 成员的虚拟设备
  // inviter: 邀请者的虚拟设备
  @Get("pods/:searchCriteria/members")
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  async listMembers(
    @Param("virtualDeviceId") vdId: string,
    @Param("searchCriteria") criteria: string,
  ) {
    // 返回数组，每个成员包含 virtualDevice 和 inviter 字段
    return this.podService.listMembers(vdId, criteria);
  }

  @Get("pods/:searchCriteria/members/:memberId")
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  async getMember(
    @Param("virtualDeviceId") vdId: string,
    @Param("searchCriteria") criteria: string,
    @Param("memberId") memberId: string,
  ) {
    return this.podService.getMember(vdId, criteria, memberId);
  }

  // 邀请管理
  @Post("pods/:searchCriteria/@inviteByDigitalId")
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  async invite(
    @Param("virtualDeviceId") vdId: string,
    @Param("searchCriteria") criteria: string,
    @Body() dto: InviteDto,
  ) {
    return this.podService.invite(vdId, criteria, dto);
  }

  @Get("pods/:searchCriteria/@recentInviteList")
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  async recentInviteList(
    @Param("virtualDeviceId") vdId: string,
    @Param("searchCriteria") criteria: string,
  ) {
    return this.podService.recentInviteList(vdId, criteria);
  }
}
```

## 权限检查逻辑

### 支持的 Scope 层级

拦截器从虚拟设备和用户上下文中提取多个 Scope，按优先级顺序包括：

1. **CHARACTER** - 角色 ID（从 `virtualDevice.characterId` 获取）
2. **DEVICE_SERIES_CODE** - 设备系列代码（从 `virtualDevice.deviceSn` 解析）
3. **USER_SCOPE** - 用户命名空间（从请求上下文 `user.ns` 获取）
4. **USER** - 用户 ID（从请求上下文 `user.subject` 获取）
5. **VIRTUAL_DEVICE** - 虚拟设备 ID（从 `virtualDevice.id` 获取）
6. **DEVICE** - 物理设备 ID（从 `virtualDevice.gearId` 获取，绑定设备后可用）

### 检查的资源字段

拦截器会检查以下字段的权限：

- `voiceId` → 检查 `VOICE:{voiceId}` 权限
- `podcastId` → 检查 `PODCAST:{podcastId}` 权限
- `chatTopicId` → 检查 `CHAT_TOPIC:{chatTopicId}` 权限
- `playlistId` → 检查对应专辑的 `ALBUM:{albumId}` 权限

### 权限检查规则

- **多 Scope 或逻辑**: 只要任一 Scope 允许访问某资源，该资源即可访问
- **字段过滤**: 如果所有 Scope 都不允许访问某字段，该字段会被设置为 `undefined`
- **必要条件**: 至少需要有一个有效的 Scope（通常是 `characterId`）才会进行权限检查

### Scope 提取示例

```typescript
// 虚拟设备数据
const virtualDevice = {
  id: "vd_123",
  characterId: "char_456",
  deviceSn: "ABC1234567890",
  gearId: "gear_789",
  voiceId: "voice_001",
  podcastId: "podcast_002",
  chatTopicId: "topic_003",
  playlistId: "playlist_004",
};

// 用户上下文（从 JWT token 中提取）
const user = {
  ns: "bubblepal/user",
  subject: "user_999",
};

// 提取的 Scopes
const scopes = [
  { type: "CHARACTER", value: "char_456" },
  { type: "DEVICE_SERIES_CODE", value: "ABC" }, // 从 SN 解析
  { type: "USER_SCOPE", value: "bubblepal" }, // 从 ns 提取
  { type: "USER", value: "user_999" },
  { type: "VIRTUAL_DEVICE", value: "vd_123" },
  { type: "DEVICE", value: "gear_789" },
];

// 需要检查的资源
const resources = [
  "VOICE:voice_001",
  "PODCAST:podcast_002",
  "CHAT_TOPIC:topic_003",
  "ALBUM:album_from_playlist_004", // 通过 playlistId 映射到 albumId
];
```

### Scope 使用场景说明

#### 1. CHARACTER Scope（角色级）

- **来源**: `virtualDevice.characterId`
- **用途**: 为角色配置专属的资源访问权限
- **场景**: 某个角色只能使用特定的声音、播客、话题
- **示例**: 角色"小明"只能使用"童声"和"儿童播客"

#### 2. DEVICE_SERIES_CODE Scope（设备系列级）

- **来源**: 从 `virtualDevice.deviceSn` 解析设备型号
- **用途**: 为同一系列的所有设备统一配置权限
- **场景**: 某个系列的设备预装特定资源包
- **示例**: "教育系列"设备预装教育类内容

#### 3. USER_SCOPE Scope（命名空间级）

- **来源**: 从 JWT token 的 `ns` 字段提取（如 `bubblepal/user` → `bubblepal`）
- **用途**: 为整个租户/品牌配置统一权限
- **场景**: B2B 客户的品牌定制内容
- **示例**: "bubblepal" 命名空间下的所有用户都能访问品牌专属内容

#### 4. USER Scope（用户级）

- **来源**: 从 JWT token 的 `subject` 字段提取
- **用途**: 为单个用户配置个性化权限
- **场景**: 用户购买的付费内容或会员专属内容
- **示例**: 用户 A 购买了会员，可以访问会员专属播客

#### 5. VIRTUAL_DEVICE Scope（虚拟设备级）

- **来源**: `virtualDevice.id`
- **用途**: 为单个虚拟设备配置独立权限
- **场景**: 精细化控制每个虚拟设备的资源访问
- **示例**: 虚拟设备 A 配置儿童模式，虚拟设备 B 配置成人模式

#### 6. DEVICE Scope（物理设备级）

- **来源**: `virtualDevice.gearId`（仅在绑定物理设备后可用）
- **用途**: 为物理设备配置特定权限
- **场景**: 激活码、设备序列号关联的权益
- **示例**: 通过序列号激活的设备可访问特定内容包

### 多 Scope 权限组合示例

```typescript
// 场景：用户购买的会员虚拟设备
{
  characterId: "char_001",      // 角色"小明"
  deviceSn: "EDU1234567890",    // 教育系列设备
  id: "vd_001",                 // 虚拟设备
  gearId: "gear_001"            // 已绑定物理设备
}

// 用户上下文
{
  ns: "bubblepal/user",         // bubblepal 命名空间
  subject: "user_vip_001"       // VIP 用户
}

// 各 Scope 的权限
CHARACTER:char_001 → 角色专属声音和话题
DEVICE_SERIES_CODE:EDU → 教育系列预装内容
USER_SCOPE:bubblepal → 品牌专属内容库
USER:user_vip_001 → VIP 会员专属播客
VIRTUAL_DEVICE:vd_001 → 虚拟设备个性化配置
DEVICE:gear_001 → 设备激活码权益

// 最终权限 = 所有 Scope 的并集（OR 逻辑）
// 用户可以访问上述所有类型的内容
```

## 性能优化

1. **智能识别**: 只对包含权限检查字段的对象进行处理
2. **自动批量优化**: 对于数组数据，拦截器始终使用批量权限检查，避免重复的 API 调用
3. **多 Scope 并行查询**: 同时查询所有 Scope 的权限，提高查询效率
4. **Scope 去重**: 自动去重相同的 Scope，避免重复查询
5. **播放列表预加载**: 批量获取播放列表信息，避免重复 API 调用
6. **Redis 缓存**: 支持多层级 Scope 的权限缓存和播放列表映射缓存
7. **异步缓存更新**: 缓存设置操作异步执行，不阻塞请求返回
8. **缓存键前缀映射表**: 使用预定义的映射表避免重复 switch 计算

## 模块配置

拦截器已在虚拟设备模块中自动注册：

```typescript
// virtual-device.module.ts
import { Module } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";
import { VirtualDevicePermissionInterceptor } from "./interceptors/virtual-device-permission.interceptor";

@Module({
  // ... other config
  providers: [
    // ... other providers
    {
      provide: APP_INTERCEPTOR,
      useClass: VirtualDevicePermissionInterceptor,
    },
  ],
})
export class VirtualDeviceModule {}
```

## 支持的实体类型

- `PalAppVirtualDevice` - 虚拟设备主实体
- `PalAppVirtualDeviceLog` - 虚拟设备日志实体
- 任何包含 `characterId`、`voiceId`、`podcastId`、`chatTopicId`、`playlistId` 字段的对象

## 注意事项

1. **只需要使用装饰器**: 不再需要手动添加 `@UseInterceptors`，拦截器已在模块级别注册
2. **只在虚拟设备模块内使用**: 这个拦截器专门为虚拟设备设计，不适用于其他模块
3. **数据路径支持**: 使用 lodash 的 `get` 和 `set` 方法，支持深层路径访问
4. **只处理标记的方法**: 只有使用 `@VirtualDevicePermissionCheck` 装饰器的方法才会进行权限检查
5. **多 Scope 或逻辑**: 任一 Scope 允许访问即可，提供更灵活的权限控制
6. **用户上下文依赖**: USER_SCOPE 和 USER scope 需要从请求的 JWT token 中提取
7. **设备绑定相关**: DEVICE scope 只有在虚拟设备绑定物理设备后才可用
8. **权限检查是异步操作**: 可能会增加少量响应时间
9. **建议只在需要权限检查的接口上使用**: 避免不必要的性能开销
10. **缓存一致性**: 当权限策略更新时，pal 服务会自动清除相关缓存

## 错误处理

拦截器实现了完善的错误处理机制，确保在各种异常情况下系统的稳定性：

### 错误处理策略

```typescript
private async checkVirtualDevicePermissions(vd: VirtualDeviceForPermissionCheck) {
  try {
    // 权限检查逻辑
    const acp = await listAccessPolicy({
      query: {
        scopes: [`CHARACTER:${vd.characterId}`],
        resources,
      },
    });
    // 处理结果...
  } catch (error) {
    // 记录错误但不阻断请求
    console.error("检查访问策略时失败:", error);
    // 出错时返回原始数据，确保服务可用性
    return vd;
  }
}
```

### 错误场景处理

1. **装饰器未标记**: 拦截器不会执行任何处理，直接透传数据
2. **播放列表 API 失败**: 跳过该播放列表的权限检查，不影响其他字段
3. **权限检查 API 失败**: 记录错误日志但保持原有字段值，确保服务可用
4. **缓存读取失败**: 降级到直接 API 调用，不影响功能
5. **数据路径不存在**: 直接返回原始数据，不抛出异常
6. **Scope 解析失败**: 记录警告日志，继续使用其他有效的 Scope

### 错误处理原则

- **服务可用性优先**: 权限检查失败不应阻断正常业务流程
- **静默失败**: 错误情况下返回原始数据，避免影响用户体验
- **详细日志**: 记录所有错误信息，便于问题排查和监控
- **降级策略**: 缓存失败时降级到直接 API 调用
- **数据完整性**: 确保数据库中的数据不受权限检查影响

## 功能开关设置

拦截器提供了灵活的配置选项，位于 `src/config/settings.ts` 中：

```typescript
export const settings = createConfig({
  // ... other config
  virtualDeviceCheck: {
    enabled: false, // 是否启用虚拟设备权限检查
    useCache: true, // 是否使用 Redis 缓存
    cacheKeys: {
      character: "ACP:CHARACTER:", // CHARACTER scope 权限缓存键前缀
      deviceSeriesCode: "ACP:DEVICE_SERIES_CODE:", // DEVICE_SERIES_CODE scope 权限缓存键前缀
      userScope: "ACP:USER_SCOPE:", // USER_SCOPE scope 权限缓存键前缀
      user: "ACP:USER:", // USER scope 权限缓存键前缀
      virtualDevice: "ACP:VIRTUAL_DEVICE:", // VIRTUAL_DEVICE scope 权限缓存键前缀
      device: "ACP:DEVICE:", // DEVICE scope 权限缓存键前缀
      playlistAlbum: "PLAYLIST_ALBUM:", // 播放列表专辑缓存键前缀
    },
  },
});
```

### 配置项说明

| 配置项                       | 类型    | 默认值                    | 说明                                               |
| ---------------------------- | ------- | ------------------------- | -------------------------------------------------- |
| `enabled`                    | boolean | false                     | 是否启用权限检查功能，关闭时拦截器不会执行任何处理 |
| `useCache`                   | boolean | true                      | 是否使用 Redis 缓存权限数据和播放列表数据          |
| `cacheKeys.character`        | string  | "ACP:CHARACTER:"          | CHARACTER scope 权限缓存键前缀                     |
| `cacheKeys.deviceSeriesCode` | string  | "ACP:DEVICE_SERIES_CODE:" | DEVICE_SERIES_CODE scope 权限缓存键前缀            |
| `cacheKeys.userScope`        | string  | "ACP:USER_SCOPE:"         | USER_SCOPE scope 权限缓存键前缀                    |
| `cacheKeys.user`             | string  | "ACP:USER:"               | USER scope 权限缓存键前缀                          |
| `cacheKeys.virtualDevice`    | string  | "ACP:VIRTUAL_DEVICE:"     | VIRTUAL_DEVICE scope 权限缓存键前缀                |
| `cacheKeys.device`           | string  | "ACP:DEVICE:"             | DEVICE scope 权限缓存键前缀                        |
| `cacheKeys.playlistAlbum`    | string  | "PLAYLIST_ALBUM:"         | 播放列表专辑映射缓存键前缀                         |

## 缓存设计

为了提高性能，拦截器实现了两层缓存机制：

### 1. 权限缓存

权限缓存支持多种 Scope 层级，每种 Scope 使用独立的缓存键前缀：

#### Scope 层级优先级

权限检查按以下优先级顺序检查多个 Scope，只要任一 Scope 允许访问即可：

1. **CHARACTER** - 角色级别权限（优先级最高）
2. **DEVICE_SERIES_CODE** - 设备系列代码权限
3. **USER_SCOPE** - 用户命名空间权限
4. **USER** - 用户级别权限
5. **VIRTUAL_DEVICE** - 虚拟设备级别权限
6. **DEVICE** - 物理设备级别权限

#### 缓存键格式

- **CHARACTER**: `ACP:CHARACTER:{characterId}`
- **DEVICE_SERIES_CODE**: `ACP:DEVICE_SERIES_CODE:{seriesCode}`
- **USER_SCOPE**: `ACP:USER_SCOPE:{namespace}`
- **USER**: `ACP:USER:{userId}`
- **VIRTUAL_DEVICE**: `ACP:VIRTUAL_DEVICE:{virtualDeviceId}`
- **DEVICE**: `ACP:DEVICE:{gearId}`

**缓存内容**: Scope 的所有权限资源列表（JSON 数组）

**示例**:

```json
[
  "VOICE:voice123",
  "PODCAST:podcast456",
  "CHAT_TOPIC:topic789",
  "ALBUM:album101"
]
```

**优势**:

- 支持多维度权限控制，灵活性更高
- 避免重复查询 `listAccessPolicy` API
- 支持批量权限检查时的高效过滤
- 按 Scope 缓存，命中率高
- 使用"或"逻辑：任一 Scope 允许访问即可

### 2. 播放列表专辑映射缓存

**缓存键格式**: `PLAYLIST_ALBUM:{playlistId}`

**缓存内容**: 播放列表对应的专辑 ID（字符串）

**示例**: `album101`

**优势**:

- 避免重复调用 `getPlaylist` 或 `listPlaylists` API
- 支持播放列表权限检查的快速映射
- 减少网络请求，提高响应速度

### 3. 权限检查流程

```mermaid
graph TD
    A[权限检查请求] --> B[提取所有 Scope]
    B --> C[CHARACTER Scope]
    B --> D[DEVICE_SERIES_CODE Scope]
    B --> E[USER_SCOPE Scope]
    B --> F[USER Scope]
    B --> G[VIRTUAL_DEVICE Scope]
    B --> H[DEVICE Scope]

    C --> I{缓存启用?}
    D --> I
    E --> I
    F --> I
    G --> I
    H --> I

    I -->|是| J[尝试从缓存获取]
    I -->|否| M[直接调用 API]

    J --> K{缓存命中?}
    K -->|是| N[使用缓存数据]
    K -->|否| M

    M --> O[调用 listAccessPolicy API]
    O --> P[异步设置缓存]
    P --> Q[合并所有 Scope 的权限]
    N --> Q

    Q --> R[应用 OR 逻辑]
    R --> S[返回最终权限结果]
```

### 4. 多 Scope 权限合并逻辑

对于每个资源（如 `VOICE:voice123`），权限检查遵循**或（OR）**逻辑：

- 只要**任意一个** Scope 允许访问该资源，则该资源可访问
- 所有 Scope 都不允许时，该资源被过滤

**示例**：

```typescript
// 虚拟设备配置
{
  characterId: "char1",        // CHARACTER scope
  deviceSn: "ABC123",          // 解析出 DEVICE_SERIES_CODE scope
  id: "vd1",                   // VIRTUAL_DEVICE scope
  gearId: "gear1"              // DEVICE scope
}

// 用户上下文
{
  userScope: "namespace1",     // USER_SCOPE scope
  userId: "user1"              // USER scope
}

// 权限检查结果
CHARACTER:char1 允许: [VOICE:voice1, PODCAST:podcast1]
DEVICE_SERIES_CODE:ABC 允许: [VOICE:voice2, CHAT_TOPIC:topic1]
USER_SCOPE:namespace1 允许: [ALBUM:album1]
USER:user1 允许: []
VIRTUAL_DEVICE:vd1 允许: [VOICE:voice1]
DEVICE:gear1 允许: []

// 最终结果（合并所有 scope 的权限）
允许访问: [VOICE:voice1, VOICE:voice2, PODCAST:podcast1, CHAT_TOPIC:topic1, ALBUM:album1]
```

### 5. 缓存更新机制

缓存更新在 PAL 服务中完成，当访问策略、播放列表有变更时（创建、更新、删除），会自动删除 Redis 中的相关缓存，确保 PALAPP 获取最新的权限数据。

**PAL 服务配置**：

```typescript
accessPolicyCache: {
  enabled: false,
  cacheKeys: {
    character: "ACP:CHARACTER:",
    deviceSeriesCode: "ACP:DEVICE_SERIES_CODE:",
    userScope: "ACP:USER_SCOPE:",
    user: "ACP:USER:",
    virtualDevice: "ACP:VIRTUAL_DEVICE:",
    device: "ACP:DEVICE:",
    playlistAlbum: "PLAYLIST_ALBUM:",
  }
}
```

**缓存一致性保证**：

- 访问策略创建时：异步设置缓存
- 访问策略更新时：删除旧缓存，下次请求时重建
- 访问策略删除时：立即删除相关缓存
- 播放列表变更时：删除播放列表映射缓存

## 测试策略

### 测试套件概览

虚拟设备权限检查系统拥有完整的 E2E 测试覆盖，包含 **13 个测试用例**，分为两个主要测试组：

```typescript
describe("虚拟设备 E2E 测试", () => {
  describe("基本 CRUD 操作", () => {
    // 2个测试用例：基础功能和访问控制
  });

  describe("字段权限控制", () => {
    // 11个测试用例：全面覆盖权限检查场景
  });
});
```

### 基本 CRUD 操作测试

#### 1. 完整生命周期测试

```typescript
it("应该处理完整的虚拟设备生命周期", async () => {
  // 测试覆盖：
  // • POST /virtual-devices - 创建虚拟设备
  // • GET /virtual-devices - 获取设备列表
  // • GET /virtual-devices/:id - 获取设备详情
  // • PATCH /virtual-devices/:id - 更新设备
  // • DELETE /virtual-devices/:id - 删除设备
  // 验证权限检查在整个生命周期中的正确应用
});
```

#### 2. 访问控制测试

```typescript
it("应该强制执行适当的访问控制", async () => {
  // 测试跨用户访问控制
  // 验证非所有者无法访问、修改或删除虚拟设备
  // 确保所有者权限正常工作
});
```

### 字段权限控制测试

#### 1. 基础权限测试

```typescript
it("应该在没有访问策略时隐藏字段", async () => {
  // 验证：无访问策略时，voiceId 字段被隐藏
  // 确认：数据库层面数据完整性
  // 检查：API 响应中敏感字段不可见
});

it("应该在存在访问策略时显示声音字段", async () => {
  // 验证：创建 VOICE 访问策略后字段可见
  // 验证：删除访问策略后字段重新隐藏
  // 确保动态权限检查正常工作
});
```

#### 2. 不同资源类型权限测试

```typescript
it("应该处理聊天主题字段权限", async () => {
  // 测试 CHAT_TOPIC 资源的权限控制
  // 验证聊天模式切换时的权限检查
  // 确保 chatTopicId 字段的正确显示/隐藏
});

it("应该处理播客字段权限", async () => {
  // 测试 PODCAST 资源的权限控制
  // 验证播客模式切换时的权限检查
  // 确保 podcastId 字段的正确显示/隐藏
});

it("应该处理专辑字段权限", async () => {
  // 测试 ALBUM 资源的权限控制（播放列表映射）
  // 验证专辑模式切换时的权限检查
  // 测试播放列表中嵌套虚拟设备的权限检查
  // 确保 playlistId 字段的正确显示/隐藏
});
```

#### 3. 高级权限场景测试

```typescript
it("应该处理角色切换和权限继承", async () => {
  // 测试虚拟设备角色更换场景
  // 验证新角色权限策略的正确应用
  // 确保权限继承的正确性
});

it("应该正确处理跨角色权限", async () => {
  // 验证不同角色间权限隔离
  // 确保角色权限不会相互影响
});

it("应该处理虚拟设备列表中的字段权限", async () => {
  // 测试批量数据权限检查
  // 验证列表查询中每个设备的权限过滤
  // 确保批量优化算法的正确性
});
```

#### 4. 嵌套数据权限测试

```typescript
it("应该处理成就进度上的虚拟设备字段权限", async () => {
  // 测试路径：GET /virtual-devices/:id/achievements
  // 测试路径：GET /virtual-devices/:id/achievements/:progressId
  // 验证嵌套对象中的 virtualDevice 字段权限
  // 使用装饰器：@VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
});

it("应该处理报告上的虚拟设备字段权限", async () => {
  // 测试路径：GET /virtual-devices/:id/reports
  // 测试路径：GET /virtual-devices/:id/reports/:reportId
  // 验证报告对象中的 virtualDevice 字段权限
  // 测试权限策略动态变更的影响
});

it("应该处理泡泡屋上的虚拟设备字段权限", async () => {
  // 测试路径：POST /virtual-devices/:id/pods
  // 测试路径：GET /virtual-devices/:id/pods
  // 测试路径：GET /virtual-devices/:id/pods/:podId
  // 测试路径：GET /virtual-devices/:id/pods/:podId/members
  // 测试路径：GET /virtual-devices/:id/pods/:podId/members/:memberId
  // 验证多路径权限检查：["owner", "me.virtualDevice", "me.inviter"]
  // 验证双路径权限检查：["virtualDevice", "inviter"]
  // 测试最复杂的权限检查场景
});
```

### 测试覆盖率目标

- **功能覆盖**: 100% 核心功能测试
- **场景覆盖**: 涵盖所有实际应用场景
- **边界测试**: 包含各种异常和边界情况
- **性能测试**: 验证批量优化的有效性
