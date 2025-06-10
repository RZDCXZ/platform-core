import type { Device as BaseDevice } from '@haivivi/push-sdk-ts-fetch';

import { PushDevice } from './types';

export function toDevice(device: BaseDevice): PushDevice {
  return {
    id: device.id,
    userId: device.userId,
    providerId: device.providerId,
    platform: device.platform,
    deviceToken: device.deviceToken,
    deviceModel: device.deviceModel,
    lastActiveTime: device.lastActiveTime,
    deleteAt: device.deleteAt,
    deleteBy: device.deleteBy,
    createAt: device.createAt,
    updateAt: device.updateAt,
    createby: device.createBy,
    updateBy: device.updateBy,
    // project: device.project,
  };
}
