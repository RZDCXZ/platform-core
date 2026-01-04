import { SetMetadata } from "@nestjs/common";

/**
 * 虚拟设备权限检查配置的 metadata key
 */
export const METADATA_KEY_VIRTUAL_DEVICE_PERMISSION_CHECK =
  "virtualDevicePermissionCheck";

/**
 * 虚拟设备权限检查配置选项
 */
export interface VirtualDevicePermissionCheckOptions {
  /**
   * 数据路径，用于指定在返回数据中查找 PalAppVirtualDevice 对象的路径
   *
   * 可以是单个路径字符串，也可以是路径字符串数组，用于处理多个不同的数据位置
   *
   * 示例：
   * - "data" - 检查返回对象的 data 字段中的 PalAppVirtualDevice
   * - "list" - 检查返回对象的 list 字段中的 PalAppVirtualDevice 数组
   * - "result.items" - 检查返回对象的 result.items 字段中的 PalAppVirtualDevice
   * - ["data.devices", "data.relatedDevices"] - 检查多个路径中的虚拟设备
   * - 不传或传空字符串 - 检查整个返回对象（如果是 PalAppVirtualDevice 或其数组）
   */
  dataPath?: string | string[];
}

/**
 * 虚拟设备权限检查装饰器
 *
 * 用于标记需要对返回的 PalAppVirtualDevice 实体进行权限检查的控制器方法。
 * 拦截器会自动检查 PalAppVirtualDevice 中的权限相关字段（characterId、voiceId、podcastId、chatTopicId、playlistId）
 *
 * @param options 权限检查配置选项
 *
 * @example
 * ```typescript
 * // 检查整个返回的 PalAppVirtualDevice
 * @VirtualDevicePermissionCheck()
 * async get() { return virtualDevice; }
 *
 * // 检查返回数据的 list 字段中的 PalAppVirtualDevice 数组
 * @VirtualDevicePermissionCheck({ dataPath: "list" })
 * async list() { return { list: virtualDevices, count: 10 }; }
 *
 * // 检查深层路径中的 PalAppVirtualDevice
 * @VirtualDevicePermissionCheck({ dataPath: "result.data.devices" })
 * async getNestedData() { ... }
 *
 * // 检查多个路径中的虚拟设备数据
 * @VirtualDevicePermissionCheck({
 *   dataPath: ["data.primaryDevices", "data.secondaryDevices"]
 * })
 * async getMultipleDevices() { ... }
 * ```
 */
export const VirtualDevicePermissionCheck = (
  options: VirtualDevicePermissionCheckOptions = {},
) => SetMetadata(METADATA_KEY_VIRTUAL_DEVICE_PERMISSION_CHECK, options);
