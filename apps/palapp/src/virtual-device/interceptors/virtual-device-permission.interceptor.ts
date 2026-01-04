import { listAccessPolicy, listPlaylists } from "@haivivi/pal-sdk-ts-fetch";
import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Inject,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { get, set } from "lodash";
import { RedisClientType } from "redis";
import { Observable } from "rxjs";
import { switchMap } from "rxjs/operators";

import { settings } from "src/config";
import { SerialNumber } from "src/device";

import {
  METADATA_KEY_VIRTUAL_DEVICE_PERMISSION_CHECK,
  VirtualDevicePermissionCheckOptions,
} from "../decorators/virtual-device-permission-check.decorator";

/**
 * 虚拟设备权限检查接口
 * 专门针对 PalAppVirtualDevice 实体的权限字段检查
 */
interface VirtualDeviceForPermissionCheck {
  id?: string;
  characterId?: string;
  deviceSn?: string;
  gearId?: string;
  voiceId?: string;
  podcastId?: string;
  chatTopicId?: string;
  playlistId?: string;
}

/**
 * 资源检查项
 */
interface ResourceCheck {
  resource: string;
  fieldName: keyof VirtualDeviceForPermissionCheck;
}

/**
 * 权限 Scope 类型
 */
interface PermissionScope {
  type:
    | "CHARACTER"
    | "DEVICE_SERIES_CODE"
    | "USER_SCOPE"
    | "USER"
    | "VIRTUAL_DEVICE"
    | "DEVICE";
  value: string;
}

/**
 * Scope 类型常量
 */
const SCOPE_TYPE = {
  CHARACTER: "CHARACTER",
  DEVICE_SERIES_CODE: "DEVICE_SERIES_CODE",
  USER_SCOPE: "USER_SCOPE",
  USER: "USER",
  VIRTUAL_DEVICE: "VIRTUAL_DEVICE",
  DEVICE: "DEVICE",
} as const;

/**
 * 资源类型枚举
 */
const RESOURCE_TYPE = {
  VOICE: "VOICE",
  PODCAST: "PODCAST",
  CHAT_TOPIC: "CHAT_TOPIC",
  ALBUM: "ALBUM",
} as const;

@Injectable()
export class VirtualDevicePermissionInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    @Inject("REDIS_CLIENT") private readonly redis: RedisClientType,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const options = this.reflector.get<VirtualDevicePermissionCheckOptions>(
      METADATA_KEY_VIRTUAL_DEVICE_PERMISSION_CHECK,
      context.getHandler(),
    );

    console.warn("VirtualDevicePermissionInterceptor options:", { options });
    console.warn(
      "VirtualDevicePermissionInterceptor settings:",
      settings.virtualDeviceCheck,
    );

    // 如果没有装饰器标记或者未启用，直接返回原始数据
    if (!options || !settings.virtualDeviceCheck.enabled) {
      return next.handle();
    }

    // 从请求上下文获取 userScope 和 userId
    const request = context.switchToHttp().getRequest();
    const userNs = get(request, "user.ns") as string | undefined;
    const userScope = userNs ? userNs.split("/")[0] : undefined;
    const userId = get(request, "user.subject") as string | undefined;

    return next.handle().pipe(
      switchMap(async (data) => {
        if (!data) {
          return data;
        }

        const { dataPath } = options;

        // 处理多个数据路径的情况
        if (Array.isArray(dataPath)) {
          return await this.processMultiplePaths(
            data,
            dataPath,
            userScope,
            userId,
          );
        } else {
          return await this.processSinglePath(
            data,
            dataPath,
            userScope,
            userId,
          );
        }
      }),
    );
  }

  /**
   * 处理单个数据路径的权限检查
   */
  private async processSinglePath(
    data: any,
    dataPath?: string,
    userScope?: string,
    userId?: string,
  ): Promise<any> {
    // 根据 dataPath 获取需要检查的数据
    const targetData = dataPath ? get(data, dataPath) : data;

    if (!targetData) {
      return data;
    }

    // 检查目标数据类型并应用相应的权限检查
    let checkedData;
    if (this.isPalAppVirtualDevice(targetData)) {
      checkedData = await this.checkVirtualDevicePermissions(
        targetData,
        userScope,
        userId,
      );
    } else if (Array.isArray(targetData) && targetData.length > 0) {
      // 始终使用批量优化检查
      checkedData = await this.checkVirtualDevicePermissionsBatch(
        targetData,
        userScope,
        userId,
      );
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

  /**
   * 处理多个数据路径的权限检查
   */
  private async processMultiplePaths(
    data: any,
    dataPaths: string[],
    userScope?: string,
    userId?: string,
  ): Promise<any> {
    // 如果根数据就是数组，需要对数组中的每个元素应用路径检查
    if (Array.isArray(data)) {
      return this.processArrayData(data, dataPaths, userScope, userId);
    }

    // 否则按原逻辑处理：每个路径指向根对象的不同属性
    const result = { ...data };

    for (const path of dataPaths) {
      const targetData = get(result, path);
      if (!targetData) continue;

      const checkedData = await this.processTargetData(
        targetData,
        userScope,
        userId,
      );
      if (checkedData !== targetData) {
        set(result, path, checkedData);
      }
    }

    return result;
  }

  /**
   * 处理数组数据的权限检查
   */
  private async processArrayData(
    data: any[],
    dataPaths: string[],
    userScope?: string,
    userId?: string,
  ): Promise<any[]> {
    const result = [...data];

    // 收集所有需要检查的虚拟设备对象
    const virtualDeviceItems: Array<{
      arrayIndex: number;
      path: string;
      virtualDevice: VirtualDeviceForPermissionCheck;
    }> = [];

    // 遍历数组，找到所有虚拟设备对象
    result.forEach((item, arrayIndex) => {
      dataPaths.forEach((path) => {
        const targetData = get(item, path);
        if (this.isPalAppVirtualDevice(targetData)) {
          virtualDeviceItems.push({
            arrayIndex,
            path,
            virtualDevice: targetData,
          });
        }
      });
    });

    if (virtualDeviceItems.length === 0) {
      return result;
    }

    // 批量处理权限检查
    await this.batchProcessPermissions(
      result,
      virtualDeviceItems,
      userScope,
      userId,
    );
    return result;
  }

  /**
   * 处理单个目标数据
   */
  private async processTargetData(
    targetData: any,
    userScope?: string,
    userId?: string,
  ): Promise<any> {
    if (this.isPalAppVirtualDevice(targetData)) {
      return this.checkVirtualDevicePermissions(targetData, userScope, userId);
    }

    if (Array.isArray(targetData) && targetData.length > 0) {
      return this.checkVirtualDevicePermissionsBatch(
        targetData,
        userScope,
        userId,
      );
    }

    return targetData;
  }

  /**
   * 批量处理数组中虚拟设备的权限检查
   */
  private async batchProcessPermissions(
    result: any[],
    virtualDeviceItems: Array<{
      arrayIndex: number;
      path: string;
      virtualDevice: VirtualDeviceForPermissionCheck;
    }>,
    userScope?: string,
    userId?: string,
  ): Promise<void> {
    // 批量获取播放列表信息
    const playlistMap = await this.batchGetPlaylistAlbums(virtualDeviceItems);

    // 直接批量检查所有设备的权限（不再按角色分组）
    await this.checkPermissionsForDeviceGroup(
      virtualDeviceItems,
      playlistMap,
      result,
      userScope,
      userId,
    );
  }

  /**
   * 批量获取播放列表对应的专辑ID
   */
  private async batchGetPlaylistAlbums(
    virtualDeviceItems: Array<{
      virtualDevice: VirtualDeviceForPermissionCheck;
    }>,
  ): Promise<Map<string, string>> {
    const playlistIds = new Set<string>();

    // 收集所有播放列表ID
    virtualDeviceItems.forEach(({ virtualDevice }) => {
      if (virtualDevice.playlistId) {
        playlistIds.add(virtualDevice.playlistId);
      }
    });

    return this.batchGetPlaylistAlbumsWithCache(playlistIds);
  }

  /**
   * 为一组虚拟设备检查权限
   */
  private async checkPermissionsForDeviceGroup(
    items: Array<{
      arrayIndex: number;
      path: string;
      virtualDevice: VirtualDeviceForPermissionCheck;
    }>,
    playlistMap: Map<string, string>,
    result: any[],
    userScope?: string,
    userId?: string,
  ): Promise<void> {
    // 收集所有需要检查的资源和对应的虚拟设备
    const allResources = new Set<string>();
    const resourceToItems = new Map<
      string,
      Array<{ arrayIndex: number; path: string; fieldName: string }>
    >();

    // 收集所有虚拟设备的 scopes
    const allScopes: PermissionScope[] = [];
    const scopeSet = new Set<string>(); // 用于去重

    items.forEach(({ arrayIndex, path, virtualDevice }) => {
      // 提取 scopes（包含 userScope 和 userId）
      const scopes = this.extractPermissionScopes(
        virtualDevice,
        userScope,
        userId,
      );
      scopes.forEach((scope) => {
        const scopeKey = `${scope.type}:${scope.value}`;
        if (!scopeSet.has(scopeKey)) {
          scopeSet.add(scopeKey);
          allScopes.push(scope);
        }
      });

      // 收集资源
      this.collectResourcesForDevice(
        virtualDevice,
        playlistMap,
        allResources,
        resourceToItems,
        arrayIndex,
        path,
      );
    });

    if (allResources.size === 0 || allScopes.length === 0) {
      return;
    }

    // 批量查询权限（支持多个 scope）
    const allowedResources = await this.getAllowedResourcesForScopes(
      allScopes,
      Array.from(allResources),
    );

    // 应用权限检查结果
    resourceToItems.forEach((items, resource) => {
      if (!allowedResources.has(resource)) {
        items.forEach(({ arrayIndex, path, fieldName }) => {
          this.removeFieldFromPath(result[arrayIndex], path, fieldName);
        });
      }
    });
  }

  /**
   * 从虚拟设备和用户上下文中提取所有可能的权限 Scope
   * 按优先级返回：CHARACTER > DEVICE_SERIES_CODE > USER_SCOPE
   */
  private extractPermissionScopes(
    virtualDevice: VirtualDeviceForPermissionCheck,
    userScope?: string,
    userId?: string,
  ): PermissionScope[] {
    const scopes: PermissionScope[] = [];

    // 1. CHARACTER scope
    if (virtualDevice.characterId) {
      scopes.push({
        type: SCOPE_TYPE.CHARACTER,
        value: virtualDevice.characterId,
      });
    }

    // 2. DEVICE_SERIES_CODE scope
    if (virtualDevice.deviceSn) {
      try {
        const { model } = SerialNumber.decodeSn(virtualDevice.deviceSn);
        scopes.push({
          type: SCOPE_TYPE.DEVICE_SERIES_CODE,
          value: model.toString(),
        });
      } catch (error) {
        console.warn(`解析设备序列号失败: ${virtualDevice.deviceSn}`, error);
      }
    }

    // 3. USER_SCOPE scope (从用户 token 中获取 namespace)
    if (userScope) {
      scopes.push({
        type: SCOPE_TYPE.USER_SCOPE,
        value: userScope,
      });
    }

    // 4. USER scope (从用户 token 中获取用户 ID)
    if (userId) {
      scopes.push({
        type: SCOPE_TYPE.USER,
        value: userId,
      });
    }

    // 5. VIRTUAL_DEVICE scope (基于虚拟设备 ID)
    if (virtualDevice.id) {
      scopes.push({
        type: SCOPE_TYPE.VIRTUAL_DEVICE,
        value: virtualDevice.id,
      });
    }

    // 6. DEVICE scope (基于设备 gearId，绑定设备后可用)
    if (virtualDevice.gearId) {
      scopes.push({
        type: SCOPE_TYPE.DEVICE,
        value: virtualDevice.gearId,
      });
    }

    return scopes;
  }

  /**
   * 统一收集虚拟设备的资源检查项
   * 将所有资源类型的收集逻辑集中在此方法
   */
  private collectResourceChecks(
    virtualDevice: VirtualDeviceForPermissionCheck,
    playlistMap: Map<string, string>,
  ): ResourceCheck[] {
    const resourceChecks: ResourceCheck[] = [];

    if (virtualDevice.voiceId) {
      resourceChecks.push({
        resource: `${RESOURCE_TYPE.VOICE}:${virtualDevice.voiceId}`,
        fieldName: "voiceId",
      });
    }
    if (virtualDevice.podcastId) {
      resourceChecks.push({
        resource: `${RESOURCE_TYPE.PODCAST}:${virtualDevice.podcastId}`,
        fieldName: "podcastId",
      });
    }
    if (virtualDevice.chatTopicId) {
      resourceChecks.push({
        resource: `${RESOURCE_TYPE.CHAT_TOPIC}:${virtualDevice.chatTopicId}`,
        fieldName: "chatTopicId",
      });
    }
    if (virtualDevice.playlistId && playlistMap.has(virtualDevice.playlistId)) {
      const albumId = playlistMap.get(virtualDevice.playlistId)!;
      resourceChecks.push({
        resource: `${RESOURCE_TYPE.ALBUM}:${albumId}`,
        fieldName: "playlistId",
      });
    }

    return resourceChecks;
  }

  /**
   * 为单个虚拟设备收集需要检查的资源
   */
  private collectResourcesForDevice(
    virtualDevice: VirtualDeviceForPermissionCheck,
    playlistMap: Map<string, string>,
    resources: Set<string>,
    resourceToItems: Map<
      string,
      Array<{ arrayIndex: number; path: string; fieldName: string }>
    >,
    arrayIndex: number,
    path: string,
  ): void {
    const resourceChecks = this.collectResourceChecks(
      virtualDevice,
      playlistMap,
    );

    // 添加到资源集合
    resourceChecks.forEach(({ resource, fieldName }) => {
      resources.add(resource);
      if (!resourceToItems.has(resource)) {
        resourceToItems.set(resource, []);
      }
      resourceToItems.get(resource)!.push({ arrayIndex, path, fieldName });
    });
  }

  /**
   * 获取多个 Scope 的允许访问资源集合
   * 对于每个 resource，只要有一个 scope 允许访问即可
   */
  private async getAllowedResourcesForScopes(
    scopes: PermissionScope[],
    resources: string[],
  ): Promise<Set<string>> {
    if (scopes.length === 0 || resources.length === 0) {
      return new Set();
    }

    console.warn("检查 Scopes 的资源权限:", { scopes, resources });

    // 首先获取所有 scope 的权限数据
    const scopePermissions = await Promise.all(
      scopes.map(async (scope) => {
        try {
          const scopeAllowedResources = await this.getAllowedResourcesForScope(
            scope,
            resources,
          );
          console.warn(
            `Scope ${scope.type}:${scope.value} 的允许资源:`,
            Array.from(scopeAllowedResources),
          );
          return scopeAllowedResources;
        } catch (error) {
          console.error(
            `获取 Scope ${scope.type}:${scope.value} 的访问权限失败:`,
            error,
          );
          return new Set<string>();
        }
      }),
    );

    // 如果只有一个 scope，直接返回其权限
    if (scopePermissions.length === 1) {
      return scopePermissions[0];
    }

    // 对每个 resource，只要有任意一个 scope 允许访问即可
    const allowedResources = new Set<string>();
    for (const resource of resources) {
      for (const scopePermission of scopePermissions) {
        if (scopePermission.has(resource)) {
          allowedResources.add(resource);
          break; // 找到一个允许的 scope 即可，继续检查下一个 resource
        }
      }
    }

    return allowedResources;
  }

  /**
   * 获取单个 Scope 的允许访问资源集合
   */
  // 缓存 key 前缀映射，避免重复 switch 计算
  private readonly cacheKeyPrefixMap = {
    [SCOPE_TYPE.CHARACTER]: settings.virtualDeviceCheck.cacheKeys.character,
    [SCOPE_TYPE.DEVICE_SERIES_CODE]:
      settings.virtualDeviceCheck.cacheKeys.deviceSeriesCode,
    [SCOPE_TYPE.USER_SCOPE]: settings.virtualDeviceCheck.cacheKeys.userScope,
    [SCOPE_TYPE.USER]: settings.virtualDeviceCheck.cacheKeys.user,
    [SCOPE_TYPE.VIRTUAL_DEVICE]:
      settings.virtualDeviceCheck.cacheKeys.virtualDevice,
    [SCOPE_TYPE.DEVICE]: settings.virtualDeviceCheck.cacheKeys.device,
  };

  private async getAllowedResourcesForScope(
    scope: PermissionScope,
    resources: string[],
  ): Promise<Set<string>> {
    if (!scope.value || resources.length === 0) {
      return new Set();
    }

    // 使用映射表获取缓存 key 前缀
    const cacheKeyPrefix = this.cacheKeyPrefixMap[scope.type] || "ACP:UNKNOWN:";
    const cacheKey = `${cacheKeyPrefix}${scope.value}`;
    const resourceSet = new Set(resources);

    try {
      // 尝试从缓存获取权限
      const cachedPermissions = await this.getCachedPermissions(cacheKey);
      if (cachedPermissions) {
        console.warn(
          `Scope ${scope.type}:${scope.value} 的缓存权限命中:`,
          Array.from(cachedPermissions),
        );
        // 计算交集：只保留请求的资源
        const intersection = new Set<string>();
        for (const resource of resources) {
          if (cachedPermissions.has(resource)) {
            intersection.add(resource);
          }
        }
        return intersection;
      }

      // 缓存未命中，从API获取权限
      const allAllowedResources = await this.fetchPermissionsFromAPI(scope);
      console.warn(
        `Scope ${scope.type}:${scope.value} 的所有允许资源:`,
        allAllowedResources,
      );

      // 异步设置缓存，不阻塞返回
      this.setCachePermissions(cacheKey, allAllowedResources);

      // 返回请求资源的交集
      const intersection = new Set<string>();
      for (const resource of allAllowedResources) {
        if (resourceSet.has(resource)) {
          intersection.add(resource);
        }
      }
      return intersection;
    } catch (error) {
      console.error(
        `获取 Scope ${scope.type}:${scope.value} 的访问权限失败:`,
        error,
      );
      // 发生错误时返回空集合，确保安全性
      return new Set();
    }
  }

  /**
   * 从缓存获取权限数据
   */
  private async getCachedPermissions(
    cacheKey: string,
  ): Promise<Set<string> | null> {
    if (!settings.virtualDeviceCheck.useCache) {
      return null;
    }

    try {
      const cachedResult = await this.redis.get(cacheKey);
      if (!cachedResult) {
        return null;
      }

      const permissions = JSON.parse(cachedResult) as string[];
      return new Set(permissions);
    } catch (error) {
      console.warn(`解析缓存数据失败 (${cacheKey}):`, error);
      // 清除损坏的缓存数据
      this.redis.del(cacheKey).catch(() => {
        // 静默处理删除缓存失败的情况
      });
      return null;
    }
  }

  /**
   * 从API获取权限数据
   */
  private async fetchPermissionsFromAPI(
    scope: PermissionScope,
  ): Promise<string[]> {
    const resourceTypes = Object.values(RESOURCE_TYPE).map(
      (type) => `${type}:`,
    );
    const scopeString = `${scope.type}:${scope.value}`;

    const acp = await listAccessPolicy({
      query: {
        scopes: [scopeString],
        resources: resourceTypes,
        _limit: 1000,
      },
    });

    return acp.data.map(
      (policy) => `${policy.resourceType}:${policy.resource}`,
    );
  }

  /**
   * 异步设置缓存权限数据
   */
  private setCachePermissions(cacheKey: string, permissions: string[]): void {
    if (!settings.virtualDeviceCheck.useCache) {
      return;
    }

    // 异步设置缓存，不等待结果
    this.redis.set(cacheKey, JSON.stringify(permissions)).catch((error) => {
      console.warn(`设置权限缓存失败 (${cacheKey}):`, error);
    });
  }

  /**
   * 批量获取播放列表专辑ID（带缓存）
   */
  private async batchGetPlaylistAlbumsWithCache(
    playlistIds: Set<string>,
  ): Promise<Map<string, string>> {
    if (playlistIds.size === 0) {
      return new Map();
    }

    const playlistMap = new Map<string, string>();
    const uncachedIds = new Set<string>();

    // 第一步：尝试从缓存获取已有数据
    if (settings.virtualDeviceCheck.useCache) {
      for (const playlistId of playlistIds) {
        const cacheKey = `${settings.virtualDeviceCheck.cacheKeys.playlistAlbum}${playlistId}`;
        try {
          const cachedResult = await this.redis.get(cacheKey);
          if (cachedResult) {
            playlistMap.set(playlistId, cachedResult);
          } else {
            uncachedIds.add(playlistId);
          }
        } catch (error) {
          console.warn(`获取播放列表缓存失败 (${cacheKey}):`, error);
          uncachedIds.add(playlistId);
        }
      }
    } else {
      // 不使用缓存时，所有ID都需要查询
      playlistIds.forEach((id) => uncachedIds.add(id));
    }

    // 第二步：批量获取未缓存的播放列表信息
    if (uncachedIds.size > 0) {
      try {
        const playlistsResp = await listPlaylists({
          query: { id: Array.from(uncachedIds) },
        });

        // 处理API响应并设置缓存
        playlistsResp.data.forEach((playlist) => {
          if (playlist.album?.id) {
            playlistMap.set(playlist.id, playlist.album.id);

            // 异步设置缓存
            if (settings.virtualDeviceCheck.useCache) {
              const cacheKey = `${settings.virtualDeviceCheck.cacheKeys.playlistAlbum}${playlist.id}`;
              this.redis.set(cacheKey, playlist.album.id).catch((error) => {
                console.warn(`设置播放列表缓存失败 (${cacheKey}):`, error);
              });
            }
          }
        });
      } catch (error) {
        console.error("批量获取播放列表失败:", error);
      }
    }

    return playlistMap;
  }

  /**
   * 从指定路径删除字段
   */
  private removeFieldFromPath(
    targetObject: any,
    path: string,
    fieldName: string,
  ): void {
    const pathParts = path.split(".");
    let current = targetObject;

    // 导航到目标对象
    for (let i = 0; i < pathParts.length; i++) {
      current = current[pathParts[i]];
      if (!current) return;
    }

    // 删除字段
    delete current[fieldName];
  }

  /**
   * 检查是否为 PalAppVirtualDevice 对象或包含需要权限检查的虚拟设备字段的对象
   */
  private isPalAppVirtualDevice(
    data: any,
  ): data is VirtualDeviceForPermissionCheck {
    return (
      data &&
      typeof data === "object" &&
      !Array.isArray(data) &&
      (data.characterId !== undefined ||
        data.voiceId !== undefined ||
        data.podcastId !== undefined ||
        data.chatTopicId !== undefined ||
        data.playlistId !== undefined)
    );
  }

  /**
   * 检查虚拟设备字段的访问权限
   * 根据角色的访问策略，过滤掉没有权限访问的资源字段
   */
  private async checkVirtualDevicePermissions(
    vd: VirtualDeviceForPermissionCheck,
    userScope?: string,
    userId?: string,
  ): Promise<VirtualDeviceForPermissionCheck> {
    // 提取所有可能的权限 Scope（包含 userScope 和 userId）
    const scopes = this.extractPermissionScopes(vd, userScope, userId);
    if (scopes.length === 0) {
      return vd;
    }

    const result = { ...vd };

    try {
      // 获取播放列表对应的专辑ID
      const playlistMap = vd.playlistId
        ? await this.batchGetPlaylistAlbumsWithCache(new Set([vd.playlistId]))
        : new Map<string, string>();

      // 使用统一的资源收集方法
      const resourceChecks = this.collectResourceChecks(vd, playlistMap);

      // 批量检查权限（支持多个 scope）
      if (resourceChecks.length > 0) {
        const resources = resourceChecks.map((check) => check.resource);
        const allowedResources = await this.getAllowedResourcesForScopes(
          scopes,
          resources,
        );

        // 删除没有权限的字段
        resourceChecks.forEach(({ resource, fieldName }) => {
          if (!allowedResources.has(resource)) {
            delete (result as any)[fieldName];
          }
        });
      }
    } catch (error) {
      console.error("检查访问策略时失败:", error);
    }

    return result;
  }

  /**
   * 批量检查虚拟设备列表的资源权限
   * 优化后的版本，避免重复的权限检查请求
   *
   * @param vdList 虚拟设备列表
   * @returns 经过权限过滤后的虚拟设备列表
   */
  private async checkVirtualDevicePermissionsBatch(
    vdList: any[],
    userScope?: string,
    userId?: string,
  ): Promise<any[]> {
    if (!vdList.length) {
      return vdList;
    }

    // 分离出需要权限检查的对象和不需要的对象
    const checkableItems: {
      index: number;
      item: VirtualDeviceForPermissionCheck;
    }[] = [];
    const result = [...vdList]; // 创建副本

    vdList.forEach((item, index) => {
      if (this.isPalAppVirtualDevice(item)) {
        checkableItems.push({ index, item });
      }
    });

    if (checkableItems.length === 0) {
      return result;
    }

    try {
      // 收集所有需要检查的资源和播放列表ID
      const allResourceChecks: Map<
        string,
        Array<{
          itemIndex: number;
          fieldName: keyof VirtualDeviceForPermissionCheck;
        }>
      > = new Map();
      const playlistIds = new Set<string>();

      // 第一步：收集所有播放列表ID
      checkableItems.forEach(({ item }) => {
        if (item.playlistId) {
          playlistIds.add(item.playlistId);
        }
      });

      // 第二步：批量获取播放列表信息
      const playlistMap = new Map<string, string>(); // playlistId -> albumId
      if (playlistIds.size > 0) {
        const cachedPlaylistMap =
          await this.batchGetPlaylistAlbumsWithCache(playlistIds);
        cachedPlaylistMap.forEach((albumId, playlistId) => {
          playlistMap.set(playlistId, albumId);
        });
      }

      // 第三步：为每个设备收集需要检查的资源
      checkableItems.forEach(({ item, index: itemIndex }) => {
        // 提取 scopes，如果没有任何 scope 则跳过
        const scopes = this.extractPermissionScopes(item, userScope, userId);
        if (scopes.length === 0) return;

        // 使用统一的资源收集方法
        const resourceChecks = this.collectResourceChecks(item, playlistMap);

        resourceChecks.forEach(({ resource, fieldName }) => {
          if (!allResourceChecks.has(resource)) {
            allResourceChecks.set(resource, []);
          }
          allResourceChecks.get(resource)!.push({ itemIndex, fieldName });
        });
      }); // 第四步：按虚拟设备分组进行批量权限检查
      const deviceGroups = new Map<
        string,
        Array<{
          resource: string;
          devices: Array<{
            itemIndex: number;
            fieldName: keyof VirtualDeviceForPermissionCheck;
          }>;
        }>
      >();

      // 收集所有的 scopes（来自所有虚拟设备，包含 userScope 和 userId）
      const allScopes: PermissionScope[] = [];
      const scopeSet = new Set<string>(); // 用于去重

      checkableItems.forEach(({ item }) => {
        const scopes = this.extractPermissionScopes(item, userScope, userId);
        scopes.forEach((scope) => {
          const scopeKey = `${scope.type}:${scope.value}`;
          if (!scopeSet.has(scopeKey)) {
            scopeSet.add(scopeKey);
            allScopes.push(scope);
          }
        });
      });

      // 按设备分组资源检查
      allResourceChecks.forEach((devices, resource) => {
        devices.forEach(({ itemIndex, fieldName }) => {
          const deviceKey = `device_${itemIndex}`;

          if (!deviceGroups.has(deviceKey)) {
            deviceGroups.set(deviceKey, []);
          }

          let resourceGroup = deviceGroups
            .get(deviceKey)!
            .find((g) => g.resource === resource);
          if (!resourceGroup) {
            resourceGroup = { resource, devices: [] };
            deviceGroups.get(deviceKey)!.push(resourceGroup);
          }
          resourceGroup.devices.push({ itemIndex, fieldName });
        });
      });

      // 第五步：执行批量权限检查并应用结果
      if (allScopes.length > 0) {
        const allResources = Array.from(allResourceChecks.keys());
        if (allResources.length === 0) return result;

        const allowedResources = await this.getAllowedResourcesForScopes(
          allScopes,
          allResources,
        );

        // 应用权限检查结果
        allResourceChecks.forEach((devices, resource) => {
          if (!allowedResources.has(resource)) {
            devices.forEach(({ itemIndex, fieldName }) => {
              const originalIndex = checkableItems[itemIndex].index;
              // 直接在原对象上删除字段，而不是创建新对象
              delete (result[originalIndex] as any)[fieldName];
            });
          }
        });
      }

      return result;
    } catch (error) {
      console.error("批量检查虚拟设备资源权限失败:", error);
      return result; // 出错时返回原始列表
    }
  }
}
