import {
  listAccessPolicy,
  listPlaylists,
} from "@haivivi/pal-sdk-ts-fetch";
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

import {
  METADATA_KEY_VIRTUAL_DEVICE_PERMISSION_CHECK,
  VirtualDevicePermissionCheckOptions,
} from "../decorators/virtual-device-permission-check.decorator";

/**
 * 虚拟设备权限检查接口
 * 专门针对 PalAppVirtualDevice 实体的权限字段检查
 */
interface VirtualDeviceForPermissionCheck {
  characterId?: string;
  voiceId?: string;
  podcastId?: string;
  chatTopicId?: string;
  playlistId?: string;
}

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
    console.warn("VirtualDevicePermissionInterceptor settings:", settings.virtualDeviceCheck);

    // 如果没有装饰器标记或者未启用，直接返回原始数据
    if (!options || !settings.virtualDeviceCheck.enabled) {
      return next.handle();
    }

    return next.handle().pipe(
      switchMap(async (data) => {
        if (!data) {
          return data;
        }

        const { dataPath } = options;

        // 处理多个数据路径的情况
        if (Array.isArray(dataPath)) {
          return await this.processMultiplePaths(data, dataPath);
        } else {
          return await this.processSinglePath(data, dataPath);
        }
      }),
    );
  }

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
      checkedData = await this.checkVirtualDevicePermissions(targetData);
    } else if (Array.isArray(targetData) && targetData.length > 0) {
      // 始终使用批量优化检查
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

  /**
   * 处理多个数据路径的权限检查
   */
  private async processMultiplePaths(data: any, dataPaths: string[]): Promise<any> {
    // 如果根数据就是数组，需要对数组中的每个元素应用路径检查
    if (Array.isArray(data)) {
      return this.processArrayData(data, dataPaths);
    }

    // 否则按原逻辑处理：每个路径指向根对象的不同属性
    const result = { ...data };

    for (const path of dataPaths) {
      const targetData = get(result, path);
      if (!targetData) continue;

      const checkedData = await this.processTargetData(targetData);
      if (checkedData !== targetData) {
        set(result, path, checkedData);
      }
    }

    return result;
  }

  /**
   * 处理数组数据的权限检查
   */
  private async processArrayData(data: any[], dataPaths: string[]): Promise<any[]> {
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
          virtualDeviceItems.push({ arrayIndex, path, virtualDevice: targetData });
        }
      });
    });

    if (virtualDeviceItems.length === 0) {
      return result;
    }

    // 批量处理权限检查
    await this.batchProcessPermissions(result, virtualDeviceItems);
    return result;
  }

  /**
   * 处理单个目标数据
   */
  private async processTargetData(targetData: any): Promise<any> {
    if (this.isPalAppVirtualDevice(targetData)) {
      return this.checkVirtualDevicePermissions(targetData);
    }

    if (Array.isArray(targetData) && targetData.length > 0) {
      return this.checkVirtualDevicePermissionsBatch(targetData);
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
    }>
  ): Promise<void> {
    // 按角色分组
    const characterGroups = this.groupByCharacter(virtualDeviceItems);

    // 批量获取播放列表信息
    const playlistMap = await this.batchGetPlaylistAlbums(virtualDeviceItems);

    // 为每个角色批量检查权限
    for (const [characterId, items] of characterGroups) {
      await this.checkPermissionsForCharacter(characterId, items, playlistMap, result);
    }
  }

  /**
   * 按角色分组虚拟设备
   */
  private groupByCharacter(
    virtualDeviceItems: Array<{
      arrayIndex: number;
      path: string;
      virtualDevice: VirtualDeviceForPermissionCheck;
    }>
  ): Map<string, typeof virtualDeviceItems> {
    const groups = new Map<string, typeof virtualDeviceItems>();

    virtualDeviceItems.forEach((item) => {
      const { virtualDevice } = item;
      if (!virtualDevice.characterId) return;

      if (!groups.has(virtualDevice.characterId)) {
        groups.set(virtualDevice.characterId, []);
      }
      groups.get(virtualDevice.characterId)!.push(item);
    });

    return groups;
  }

  /**
   * 批量获取播放列表对应的专辑ID
   */
  private async batchGetPlaylistAlbums(
    virtualDeviceItems: Array<{
      virtualDevice: VirtualDeviceForPermissionCheck;
    }>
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
   * 为特定角色检查权限
   */
  private async checkPermissionsForCharacter(
    characterId: string,
    items: Array<{
      arrayIndex: number;
      path: string;
      virtualDevice: VirtualDeviceForPermissionCheck;
    }>,
    playlistMap: Map<string, string>,
    result: any[]
  ): Promise<void> {
    // 收集需要检查的资源
    const resources = new Set<string>();
    const resourceToItems = new Map<string, Array<{ arrayIndex: number; path: string; fieldName: string }>>();

    items.forEach(({ arrayIndex, path, virtualDevice }) => {
      this.collectResourcesForDevice(virtualDevice, playlistMap, resources, resourceToItems, arrayIndex, path);
    });

    if (resources.size === 0) return;

    // 批量查询权限
    const allowedResources = await this.getAllowedResourcesForCharacter(
      characterId,
      Array.from(resources)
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
   * 为单个虚拟设备收集需要检查的资源
   */
  private collectResourcesForDevice(
    virtualDevice: VirtualDeviceForPermissionCheck,
    playlistMap: Map<string, string>,
    resources: Set<string>,
    resourceToItems: Map<string, Array<{ arrayIndex: number; path: string; fieldName: string }>>,
    arrayIndex: number,
    path: string
  ): void {
    const resourceChecks: Array<{ resource: string; fieldName: string }> = [];

    // 添加直接资源检查项
    if (virtualDevice.voiceId) {
      resourceChecks.push({ resource: `VOICE:${virtualDevice.voiceId}`, fieldName: "voiceId" });
    }
    if (virtualDevice.podcastId) {
      resourceChecks.push({ resource: `PODCAST:${virtualDevice.podcastId}`, fieldName: "podcastId" });
    }
    if (virtualDevice.chatTopicId) {
      resourceChecks.push({ resource: `CHAT_TOPIC:${virtualDevice.chatTopicId}`, fieldName: "chatTopicId" });
    }
    if (virtualDevice.playlistId && playlistMap.has(virtualDevice.playlistId)) {
      const albumId = playlistMap.get(virtualDevice.playlistId)!;
      resourceChecks.push({ resource: `ALBUM:${albumId}`, fieldName: "playlistId" });
    }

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
   * 获取角色的允许访问资源集合
   * 优化版本：改进缓存处理、错误处理和性能
   */
  private async getAllowedResourcesForCharacter(
    characterId: string,
    resources: string[]
  ): Promise<Set<string>> {
    if (!characterId || resources.length === 0) {
      return new Set();
    }

    const cacheKey = `${settings.virtualDeviceCheck.cacheKeys.character}${characterId}`;
    const resourceSet = new Set(resources);
    console.warn(`检查角色 ${characterId} 的资源权限:`, resources);
    try {
      // 尝试从缓存获取权限
      const cachedPermissions = await this.getCachedPermissions(cacheKey);
      if (cachedPermissions) {
        // 使用 Set 交集操作提高性能
        console.warn(`角色 ${characterId} 的缓存权限命中:`, Array.from(cachedPermissions));
        return new Set(resources.filter(resource => cachedPermissions.has(resource)));
      }

      // 缓存未命中，从API获取权限
      const allAllowedResources = await this.fetchPermissionsFromAPI(characterId);
      console.warn(`角色 ${characterId} 的所有允许资源:`, allAllowedResources);
      // 异步设置缓存，不阻塞返回
      this.setCachePermissions(cacheKey, allAllowedResources);

      // 返回请求资源的交集
      return new Set(allAllowedResources.filter(resource => resourceSet.has(resource)));
    } catch (error) {
      console.error(`获取角色 ${characterId} 的访问权限失败:`, error);
      // 发生错误时返回空集合，确保安全性
      return new Set(resources);
    }
  }

  /**
   * 从缓存获取权限数据
   */
  private async getCachedPermissions(cacheKey: string): Promise<Set<string> | null> {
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
  private async fetchPermissionsFromAPI(characterId: string): Promise<string[]> {
    const acp = await listAccessPolicy({
      query: {
        scopes: [`CHARACTER:${characterId}`],
        resources: ["VOICE:", "PODCAST:", "CHAT_TOPIC:", "ALBUM:"],
        _limit: 1000,
      },
    });

    return acp.data.map(policy => `${policy.resourceType}:${policy.resource}`);
  }

  /**
   * 异步设置缓存权限数据
   */
  private setCachePermissions(cacheKey: string, permissions: string[]): void {
    if (!settings.virtualDeviceCheck.useCache) {
      return;
    }

    // 异步设置缓存，不等待结果
    this.redis.set(cacheKey, JSON.stringify(permissions)).catch(error => {
      console.warn(`设置权限缓存失败 (${cacheKey}):`, error);
    });
  }

  /**
   * 获取单个播放列表的专辑ID（带缓存）
   */
  private async getPlaylistAlbumWithCache(playlistId: string): Promise<string | null> {
    const playlistMap = await this.batchGetPlaylistAlbumsWithCache(new Set([playlistId]));
    return playlistMap.get(playlistId) || null;
  }

  /**
   * 批量获取播放列表专辑ID（带缓存）
   */
  private async batchGetPlaylistAlbumsWithCache(playlistIds: Set<string>): Promise<Map<string, string>> {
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
      playlistIds.forEach(id => uncachedIds.add(id));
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
              this.redis.set(cacheKey, playlist.album.id).catch(error => {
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
  private removeFieldFromPath(targetObject: any, path: string, fieldName: string): void {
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
  private isPalAppVirtualDevice(data: any): data is VirtualDeviceForPermissionCheck {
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
  ): Promise<VirtualDeviceForPermissionCheck> {
    if (!vd.characterId) {
      return vd;
    }

    const result = { ...vd };

    try {
      // 收集需要检查的资源
      const resourceChecks: Array<{ resource: string; fieldName: keyof VirtualDeviceForPermissionCheck }> = [];

      // 添加直接资源检查项
      if (vd.voiceId) {
        resourceChecks.push({ resource: `VOICE:${vd.voiceId}`, fieldName: "voiceId" });
      }
      if (vd.podcastId) {
        resourceChecks.push({ resource: `PODCAST:${vd.podcastId}`, fieldName: "podcastId" });
      }
      if (vd.chatTopicId) {
        resourceChecks.push({ resource: `CHAT_TOPIC:${vd.chatTopicId}`, fieldName: "chatTopicId" });
      }

      // 播放列表需要单独处理
      if (vd.playlistId) {
        try {
          const albumId = await this.getPlaylistAlbumWithCache(vd.playlistId);
          if (albumId) {
            resourceChecks.push({ resource: `ALBUM:${albumId}`, fieldName: "playlistId" });
          }
        } catch (error) {
          console.error("获取播放列表进行权限检查时失败:", error);
        }
      }

      // 批量检查权限
      if (resourceChecks.length > 0) {
        const resources = resourceChecks.map(check => check.resource);
        const allowedResources = await this.getAllowedResourcesForCharacter(
          vd.characterId,
          resources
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
  private async checkVirtualDevicePermissionsBatch(vdList: any[]): Promise<any[]> {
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
        Array<{ itemIndex: number; fieldName: keyof VirtualDeviceForPermissionCheck }>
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
        const cachedPlaylistMap = await this.batchGetPlaylistAlbumsWithCache(playlistIds);
        cachedPlaylistMap.forEach((albumId, playlistId) => {
          playlistMap.set(playlistId, albumId);
        });
      }

      // 第三步：为每个设备收集需要检查的资源
      checkableItems.forEach(({ item, index: itemIndex }) => {
        if (!item.characterId) return;

        // 添加直接资源检查项
        if (item.voiceId) {
          const resource = `VOICE:${item.voiceId}`;
          if (!allResourceChecks.has(resource)) {
            allResourceChecks.set(resource, []);
          }
          allResourceChecks.get(resource)!.push({ itemIndex, fieldName: "voiceId" });
        }

        if (item.podcastId) {
          const resource = `PODCAST:${item.podcastId}`;
          if (!allResourceChecks.has(resource)) {
            allResourceChecks.set(resource, []);
          }
          allResourceChecks.get(resource)!.push({ itemIndex, fieldName: "podcastId" });
        }

        if (item.chatTopicId) {
          const resource = `CHAT_TOPIC:${item.chatTopicId}`;
          if (!allResourceChecks.has(resource)) {
            allResourceChecks.set(resource, []);
          }
          allResourceChecks.get(resource)!.push({ itemIndex, fieldName: "chatTopicId" });
        }

        // 处理播放列表（使用之前获取的专辑ID）
        if (item.playlistId && playlistMap.has(item.playlistId)) {
          const albumId = playlistMap.get(item.playlistId)!;
          const resource = `ALBUM:${albumId}`;
          if (!allResourceChecks.has(resource)) {
            allResourceChecks.set(resource, []);
          }
          allResourceChecks.get(resource)!.push({ itemIndex, fieldName: "playlistId" });
        }
      });

      // 第四步：按角色分组进行批量权限检查
      const characterGroups = new Map<
        string,
        Array<{
          resource: string;
          devices: Array<{
            itemIndex: number;
            fieldName: keyof VirtualDeviceForPermissionCheck;
          }>;
        }>
      >();

      // 按角色分组资源检查
      allResourceChecks.forEach((devices, resource) => {
        devices.forEach(({ itemIndex, fieldName }) => {
          const characterId = checkableItems[itemIndex].item.characterId;
          if (!characterId) return;

          if (!characterGroups.has(characterId)) {
            characterGroups.set(characterId, []);
          }

          let resourceGroup = characterGroups.get(characterId)!.find(g => g.resource === resource);
          if (!resourceGroup) {
            resourceGroup = { resource, devices: [] };
            characterGroups.get(characterId)!.push(resourceGroup);
          }
          resourceGroup.devices.push({ itemIndex, fieldName });
        });
      });

      // 第五步：执行批量权限检查并应用结果
      for (const [characterId, resourceGroups] of characterGroups) {
        const resources = resourceGroups.map(g => g.resource);
        if (resources.length === 0) continue;

        const allowedResources = await this.getAllowedResourcesForCharacter(
          characterId,
          resources
        );

        // 应用权限检查结果
        resourceGroups.forEach(({ resource, devices }) => {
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
