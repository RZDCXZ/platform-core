import type { DeviceMfr as BaseDeviceMfr } from "@haivivi/pms-sdk-ts-fetch";

import type { DeviceMfr } from "./types";

/**
 * 转换制造商
 * @param deviceMfr - 后端 deviceMfr
 * @returns 前端 deviceMfr
 */
export function toDeviceMfr(deviceMfr: BaseDeviceMfr): DeviceMfr {
  return {
    mfrName: deviceMfr.mfrName,
    mfrNo: deviceMfr.mfrNo,
    id: deviceMfr.id,
    createAt: deviceMfr.createAt,
    updateAt: deviceMfr.updateAt,
  };
}
