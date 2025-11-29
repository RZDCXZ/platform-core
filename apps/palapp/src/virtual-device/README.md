# 虚拟设备权限拦截器

## 概述

`VirtualDevicePermissionInterceptor` 是专门为虚拟设备模块设计的 NestJS 拦截器，配合 `@VirtualDevicePermissionCheck` 装饰器使用，用于自动检查返回的 `PalAppVirtualDevice` 实体的资源权限。它会根据角色的访问策略，过滤掉没有权限访问的资源字段（如 `voiceId`、`podcastId`、`chatTopicId`、`playlistId` 等）。

## 功能特性

1. **专用于虚拟设备**: 只在虚拟设备模块内使用，代码位置更加合理
2. **基于实体结构**: 专门检查 `PalAppVirtualDevice` 实体结构，而不是简单的字段匹配
3. **装饰器配置**: 通过 `@VirtualDevicePermissionCheck` 装饰器指定数据路径和配置选项
4. **自动全局应用**: 拦截器在虚拟设备模块级别注册，无需手动添加 `@UseInterceptors`
5. **智能数据定位**: 支持通过 `dataPath` 参数指定返回数据中 `PalAppVirtualDevice` 的位置
6. **自动权限检查**: 拦截器会自动识别返回数据中的 `PalAppVirtualDevice` 对象并进行权限检查
7. **批量优化**: 支持批量权限检查，避免重复的 API 调用
8. **播放列表处理**: 特殊处理播放列表权限检查，通过专辑 ID 进行权限验证
9. **错误处理**: 在权限检查失败时保持原有字段值，确保系统稳定性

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

## 使用方法

### 1. 基本用法

只需要添加 `@VirtualDevicePermissionCheck` 装饰器即可：

```typescript
import { VirtualDevicePermissionCheck } from './decorators/virtual-device-permission-check.decorator';

@Controller('virtual-devices')
export class VirtualDeviceController {
  
  // 检查整个返回的 PalAppVirtualDevice
  @Get(':id')
  @VirtualDevicePermissionCheck()
  async get(@Param('id') id: string): Promise<PalAppVirtualDevice> {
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
@Controller('virtual-devices')
export class VirtualDeviceController {
  
  // 检查返回数据的 list 字段中的 PalAppVirtualDevice 数组
  @Get('complex-data')
  @VirtualDevicePermissionCheck({ dataPath: "list" })
  async getComplexData() {
    const result = await this.virtualDeviceService.getComplexData();
    return {
      total: result.count,
      list: result.items, // 这个 list 中的 PalAppVirtualDevice 会被检查权限
      metadata: result.meta
    };
  }

  // 检查深层嵌套数据中的 PalAppVirtualDevice
  @Get('nested-data')
  @VirtualDevicePermissionCheck({ dataPath: "result.data.virtualDevices" })
  async getNestedData() {
    return {
      success: true,
      result: {
        data: {
          virtualDevices: await this.virtualDeviceService.list() // 这些 PalAppVirtualDevice 会被检查权限
        }
      }
    };
  }
}
```

### 3. 当前实际应用

在虚拟设备控制器中的使用示例：

```typescript
@Controller('virtual-devices')
export class VirtualDeviceController {
  
  @Get()
  @VirtualDevicePermissionCheck()
  async list() {
    const { list } = await this.virtualDeviceService.list();
    return list;
  }

  @Get(':id')
  @VirtualDevicePermissionCheck()
  async get(@Param('id') id: string) {
    return this.virtualDeviceService.get(id);
  }

  @Patch(':id')
  @VirtualDevicePermissionCheck()
  async update(@Param('id') id: string, @Body() dto: UpdateDto) {
    return this.virtualDeviceService.update(id, dto);
  }

  @Get(':id/logs')
  @VirtualDevicePermissionCheck()
  async getLogs(@Param('id') id: string) {
    const { list } = await this.virtualDeviceService.getLogs(id);
    return list; // PalAppVirtualDeviceLog 也支持权限检查
  }
}
```

## 权限检查逻辑

拦截器会检查以下字段的权限：

- `characterId` - 必须存在才会进行权限检查
- `voiceId` → 检查 `VOICE:{voiceId}` 权限
- `podcastId` → 检查 `PODCAST:{podcastId}` 权限
- `chatTopicId` → 检查 `CHAT_TOPIC:{chatTopicId}` 权限
- `playlistId` → 检查对应专辑的 `ALBUM:{albumId}` 权限

如果某个字段没有访问权限，该字段会被设置为 `undefined`。

## 性能优化

1. **智能识别**: 只对包含权限检查字段的对象进行处理
2. **自动批量优化**: 对于数组数据，拦截器始终使用批量权限检查，避免重复的 API 调用
3. **播放列表预加载**: 批量获取播放列表信息，避免重复 API 调用
4. **按角色分组**: 相同角色的权限检查会合并处理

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
5. **权限检查是异步操作**: 可能会增加少量响应时间
6. **建议只在需要权限检查的接口上使用**: 避免不必要的性能开销

## 错误处理

- 当装饰器未标记时，拦截器不会执行任何处理
- 当播放列表 API 调用失败时，会跳过该播放列表的权限检查
- 当权限检查 API 失败时，会记录错误日志但保持原有字段值
- 确保即使权限检查失败，也不会影响正常业务流程