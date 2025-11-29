# 虚拟设备字段权限检查架构技术方案

## 1. 概述

虚拟设备字段权限检查是基于 NestJS 拦截器和装饰器设计的细粒度权限控制系统，专门用于控制用户对虚拟设备相关资源字段的访问权限。该系统通过自动化的方式，在 API 响应阶段动态过滤掉用户无权访问的资源字段，确保数据安全性。

### 1.1 核心价值
- **细粒度权限控制**：字段级别的访问权限管理
- **自动化处理**：通过拦截器自动应用权限检查，无需在业务逻辑中手动处理
- **性能优化**：批量权限检查，减少 API 调用次数
- **类型安全**：基于 TypeScript 的强类型检查
- **灵活配置**：支持多种数据路径和复杂嵌套结构

## 2. 系统架构

### 2.1 整体架构图

```
┌─────────────────────────────────────────────────────────────────────┐
│                           应用层 (Application Layer)                  │
├─────────────────────────────────────────────────────────────────────┤
│  VirtualDeviceController  │  PodController  │  Other Controllers    │
│  @VirtualDevicePermissionCheck()            │                       │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          拦截器层 (Interceptor Layer)                  │
├─────────────────────────────────────────────────────────────────────┤
│              VirtualDevicePermissionInterceptor                     │
│  • 装饰器检测与配置解析                                                 │
│  • 数据路径处理与虚拟设备识别                                           │
│  • 批量权限检查与字段过滤                                               │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         权限服务层 (Permission Layer)                  │
├─────────────────────────────────────────────────────────────────────┤
│                     PAL SDK (listAccessPolicy)                     │
│  • 访问策略查询 (Access Policy Query)                                │
│  • 资源权限验证 (Resource Permission Verification)                   │
└─────────────────────────────────────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────┐
│                         数据处理层 (Data Layer)                        │
├─────────────────────────────────────────────────────────────────────┤
│  字段过滤 (Field Filtering)  │  批量处理 (Batch Processing)          │
│  • voiceId 过滤             │  • 按角色分组处理                        │
│  • podcastId 过滤           │  • 播放列表批量获取                      │
│  • chatTopicId 过滤         │  • 资源权限批量验证                      │
│  • playlistId 过滤          │                                        │
└─────────────────────────────────────────────────────────────────────┘
```

### 2.2 核心组件

#### 2.2.1 装饰器 (Decorator)
- **文件位置**: `src/virtual-device/decorators/virtual-device-permission-check.decorator.ts`
- **核心功能**: 标记需要权限检查的控制器方法，配置数据路径

#### 2.2.2 拦截器 (Interceptor)
- **文件位置**: `src/virtual-device/interceptors/virtual-device-permission.interceptor.ts`
- **核心功能**: 实际执行权限检查和字段过滤逻辑

#### 2.2.3 模块注册 (Module Registration)
- **文件位置**: `src/virtual-device/virtual-device.module.ts`
- **核心功能**: 全局注册拦截器，自动应用到模块内所有控制器

## 3. 权限模型

### 3.1 虚拟设备权限字段

```typescript
interface VirtualDeviceForPermissionCheck {
  characterId?: string;    // 角色ID (用于权限范围确定)
  voiceId?: string;        // 声音资源ID
  podcastId?: string;      // 播客资源ID
  chatTopicId?: string;    // 聊天主题资源ID
  playlistId?: string;     // 播放列表资源ID
}
```

### 3.2 资源类型映射

| 虚拟设备字段 | 权限资源类型 | 说明 |
|------------|------------|------|
| `voiceId` | `VOICE:${voiceId}` | 声音资源直接映射 |
| `podcastId` | `PODCAST:${podcastId}` | 播客资源直接映射 |
| `chatTopicId` | `CHAT_TOPIC:${chatTopicId}` | 聊天主题资源直接映射 |
| `playlistId` | `ALBUM:${albumId}` | 播放列表需要先获取对应的专辑ID |

### 3.3 权限检查流程

```mermaid
graph TD
    A[API 请求] --> B[控制器方法执行]
    B --> C[拦截器检查装饰器]
    C --> D{是否有装饰器?}
    D -->|否| E[直接返回原始数据]
    D -->|是| F[解析数据路径配置]
    F --> G[定位虚拟设备对象]
    G --> H[按角色分组]
    H --> I[批量获取播放列表信息]
    I --> J[收集需要检查的资源]
    J --> K[批量查询访问策略]
    K --> L[应用权限过滤]
    L --> M[返回过滤后的数据]
```

## 4. 实现细节

### 4.1 装饰器使用方式

#### 4.1.1 基本用法
```typescript
@Controller('virtual-devices')
export class VirtualDeviceController {
  
  // 检查整个返回的虚拟设备对象
  @Get(':id')
  @VirtualDevicePermissionCheck()
  async get(@Param('id') id: string): Promise<PalAppVirtualDevice> {
    return this.virtualDeviceService.get(id);
  }

  // 检查数组中的虚拟设备对象
  @Get()
  @VirtualDevicePermissionCheck()
  async list(): Promise<PalAppVirtualDevice[]> {
    const { list } = await this.virtualDeviceService.list();
    return list;
  }
}
```

#### 4.1.2 高级用法 - 数据路径配置
```typescript
@Controller('pods')
export class PodController {
  
  // 检查多个路径中的虚拟设备
  @Get()
  @VirtualDevicePermissionCheck({ 
    dataPath: ["owner", "me.virtualDevice", "me.inviter"] 
  })
  async list(): Promise<PodResponse[]> {
    // 返回结构:
    // {
    //   owner: PalAppVirtualDevice,      // 需要检查
    //   me: {
    //     virtualDevice: PalAppVirtualDevice, // 需要检查
    //     inviter: PalAppVirtualDevice        // 需要检查
    //   }
    // }
    return this.podService.list();
  }

  // 检查嵌套对象中的虚拟设备
  @Get(':id/members')
  @VirtualDevicePermissionCheck({ 
    dataPath: ["virtualDevice", "inviter"] 
  })
  async getMembers(@Param('id') id: string): Promise<MemberResponse[]> {
    // 数组中每个元素都包含需要检查的虚拟设备字段
    return this.podService.getMembers(id);
  }
}
```

### 4.2 拦截器核心算法

#### 4.2.1 数据路径处理
```typescript
/**
 * 处理单个数据路径的权限检查
 */
private async processSinglePath(data: any, dataPath?: string): Promise<any> {
  // 根据 dataPath 获取需要检查的数据
  const targetData = dataPath ? get(data, dataPath) : data;

  if (!targetData) {
    return data;
  }

  // 检查目标数据类型并应用相应的权限检查
  let checkedData;
  if (this.isPalAppVirtualDevice(targetData)) {
    // 单个虚拟设备对象
    checkedData = await this.checkVirtualDevicePermissions(targetData);
  } else if (Array.isArray(targetData) && targetData.length > 0) {
    // 虚拟设备数组 - 使用批量优化检查
    checkedData = await this.checkVirtualDevicePermissionsBatch(targetData);
  } else {
    // 数据类型不匹配，直接返回
    return data;
  }

  // 如果有 dataPath，将检查后的数据设置回原位置
  if (dataPath) {
    const result = { ...data };
    set(result, dataPath, checkedData);
    return result;
  } else {
    return checkedData;
  }
}
```

#### 4.2.2 批量权限检查优化
```typescript
/**
 * 批量检查虚拟设备列表的资源权限
 * 优化后的版本，避免重复的权限检查请求
 */
private async checkVirtualDevicePermissionsBatch(vdList: any[]): Promise<any[]> {
  // 第一步：收集所有播放列表ID
  const playlistIds = new Set<string>();
  vdList.forEach((item) => {
    if (this.isPalAppVirtualDevice(item) && item.playlistId) {
      playlistIds.add(item.playlistId);
    }
  });

  // 第二步：批量获取播放列表信息
  const playlistMap = await this.batchGetPlaylistAlbums(Array.from(playlistIds));

  // 第三步：按角色分组进行批量权限检查
  const characterGroups = new Map();
  // ... 按角色分组逻辑

  // 第四步：执行批量权限检查并应用结果
  for (const [characterId, resourceGroups] of characterGroups) {
    const resources = resourceGroups.map(g => g.resource);
    const acp = await listAccessPolicy({
      query: {
        scopes: [`CHARACTER:${characterId}`],
        resources,
      },
    });

    const allowedResources = new Set(
      acp.data.map(policy => `${policy.resourceType}:${policy.resource}`)
    );

    // 应用权限检查结果 - 删除无权限的字段
    // ...
  }

  return result;
}
```

### 4.3 性能优化策略

#### 4.3.1 批量处理优化
1. **播放列表批量获取**: 使用 `listPlaylists` 替代多次 `getPlaylist` 调用
2. **权限批量查询**: 按角色分组，一次性查询所有需要的资源权限
3. **资源去重**: 避免重复检查相同的资源ID

#### 4.3.2 内存优化
1. **原地修改**: 直接在原对象上删除字段，避免创建新对象
2. **按需处理**: 只对包含权限字段的对象进行处理
3. **早期返回**: 无权限字段时提前返回

## 5. 应用场景分析

### 5.1 虚拟设备控制器 (VirtualDeviceController)

#### 5.1.1 基础 CRUD 操作 - 直接权限检查
```typescript
@Controller('virtual-devices')
export class VirtualDeviceController {
  
  // 创建虚拟设备
  @VirtualDevicePermissionCheck()
  @Post()
  create() { /* POST /virtual-devices */ }

  // 获取虚拟设备列表
  @VirtualDevicePermissionCheck()
  @Get()
  list() { /* GET /virtual-devices */ }

  // 获取单个虚拟设备
  @VirtualDevicePermissionCheck()
  @Get(':virtualDeviceId')
  get() { /* GET /virtual-devices/:virtualDeviceId */ }

  // 更新虚拟设备
  @VirtualDevicePermissionCheck()
  @Patch(':virtualDeviceId')
  update() { /* PATCH /virtual-devices/:virtualDeviceId */ }

  // 切换聊天模式
  @VirtualDevicePermissionCheck()
  @Post(':virtualDeviceId/@changeChatMode')
  changeChatMode() { /* POST /virtual-devices/:virtualDeviceId/@changeChatMode */ }

  // 切换聊天类型（已废弃）
  @VirtualDevicePermissionCheck()
  @Post(':virtualDeviceId/@changeChatType')
  changeChatType() { /* POST /virtual-devices/:virtualDeviceId/@changeChatType */ }
}
```

#### 5.1.2 嵌套数据权限检查 - 指定数据路径
```typescript
@Controller('virtual-devices')
export class VirtualDeviceController {
  
  // 获取报告列表（检查报告中的虚拟设备字段）
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(':virtualDeviceId/reports')
  listReports() { /* GET /virtual-devices/:virtualDeviceId/reports */ }

  // 获取单个报告（检查报告中的虚拟设备字段）
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(':virtualDeviceId/reports/:reportId')
  getReport() { /* GET /virtual-devices/:virtualDeviceId/reports/:reportId */ }

  // 获取成就进度列表（检查成就进度中的虚拟设备字段）
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(':virtualDeviceId/achievements')
  listAchievementProgress() { /* GET /virtual-devices/:virtualDeviceId/achievements */ }

  // 获取单个成就进度（检查成就进度中的虚拟设备字段）
  @VirtualDevicePermissionCheck({ dataPath: "virtualDevice" })
  @Get(':virtualDeviceId/achievements/:achievementProgressId')
  getAchievementProgress() { /* GET /virtual-devices/:virtualDeviceId/achievements/:achievementProgressId */ }
}
```

### 5.2 泡泡屋控制器 (PodController)

#### 5.2.1 复杂多路径权限检查
```typescript
@Controller('virtual-devices/:virtualDeviceId')
export class PodController {
  
  // 泡泡屋基础操作 - 检查三个路径的虚拟设备
  @VirtualDevicePermissionCheck({ dataPath: ["owner", "me.virtualDevice", "me.inviter"] })
  @Post('pods')
  create() { /* POST /virtual-devices/:virtualDeviceId/pods */ }

  @VirtualDevicePermissionCheck({ dataPath: ["owner", "me.virtualDevice", "me.inviter"] })
  @Get('pods')
  list() { /* GET /virtual-devices/:virtualDeviceId/pods */ }

  @VirtualDevicePermissionCheck({ dataPath: ["owner", "me.virtualDevice", "me.inviter"] })
  @Get('pods/:searchCriteria')
  getDetail() { /* GET /virtual-devices/:virtualDeviceId/pods/:searchCriteria */ }

  @VirtualDevicePermissionCheck({ dataPath: ["owner", "me.virtualDevice", "me.inviter"] })
  @Patch('pods/:searchCriteria')
  update() { /* PATCH /virtual-devices/:virtualDeviceId/pods/:searchCriteria */ }

  @VirtualDevicePermissionCheck({ dataPath: ["owner", "me.virtualDevice", "me.inviter"] })
  @Post('pods/:searchCriteria/@setOwner')
  setOwner() { /* POST /virtual-devices/:virtualDeviceId/pods/:searchCriteria/@setOwner */ }
}
```

#### 5.2.2 成员管理 - 检查两个路径的虚拟设备
```typescript
@Controller('virtual-devices/:virtualDeviceId')
export class PodController {
  
  // 成员列表和详情
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Get('pods/:searchCriteria/members')
  listMembers() { /* GET /virtual-devices/:virtualDeviceId/pods/:searchCriteria/members */ }

  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Get('pods/:searchCriteria/members/:memberId')
  getMember() { /* GET /virtual-devices/:virtualDeviceId/pods/:searchCriteria/members/:memberId */ }

  // 成员操作
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post('pods/:searchCriteria/@join')
  join() { /* POST /virtual-devices/:virtualDeviceId/pods/:searchCriteria/@join */ }

  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post('pods/:searchCriteria/@alias')
  updateMemberAlias() { /* POST /virtual-devices/:virtualDeviceId/pods/:searchCriteria/@alias */ }

  // 成员审核
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post('pods/:searchCriteria/members/:memberId/@accept')
  acceptJoin() { /* POST /virtual-devices/:virtualDeviceId/pods/:searchCriteria/members/:memberId/@accept */ }

  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post('pods/:searchCriteria/members/:memberId/@reject')
  rejectJoin() { /* POST /virtual-devices/:virtualDeviceId/pods/:searchCriteria/members/:memberId/@reject */ }

  // 邀请管理
  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post('pods/:searchCriteria/@inviteByDigitalId')
  invite() { /* POST /virtual-devices/:virtualDeviceId/pods/:searchCriteria/@inviteByDigitalId */ }

  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Get('pods/:searchCriteria/@recentInviteList')
  recentInviteList() { /* GET /virtual-devices/:virtualDeviceId/pods/:searchCriteria/@recentInviteList */ }

  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post('pods/:searchCriteria/@accept')
  acceptInvite() { /* POST /virtual-devices/:virtualDeviceId/pods/:searchCriteria/@accept */ }

  @VirtualDevicePermissionCheck({ dataPath: ["virtualDevice", "inviter"] })
  @Post('pods/:searchCriteria/@reject')
  rejectInvite() { /* POST /virtual-devices/:virtualDeviceId/pods/:searchCriteria/@reject */ }
}
```


## 6. 错误处理

### 6.1 错误处理策略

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

## 7. 测试策略

### 7.1 E2E 测试套件概览

虚拟设备权限检查系统拥有完整的 E2E 测试覆盖，包含 **13个测试用例**，分为两个主要测试组：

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

### 7.2 基本 CRUD 操作测试

#### 7.2.1 完整生命周期测试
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

#### 7.2.2 访问控制测试
```typescript
it("应该强制执行适当的访问控制", async () => {
  // 测试跨用户访问控制
  // 验证非所有者无法访问、修改或删除虚拟设备
  // 确保所有者权限正常工作
});
```

### 7.3 字段权限控制测试

#### 7.3.1 基础权限测试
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

#### 7.3.2 不同资源类型权限测试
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

#### 7.3.3 高级权限场景测试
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

#### 7.3.4 嵌套数据权限测试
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

## 9. 未来扩展规划

### 9.1 功能扩展

1. **更多资源类型支持**: 扩展支持更多类型的资源权限检查
2. **缓存机制**: 引入访问策略缓存，提升性能