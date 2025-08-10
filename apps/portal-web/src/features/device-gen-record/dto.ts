import type { DeviceGenRecord as BaseDeviceGenRecord } from "@haivivi/pms-sdk-ts-fetch";
// eslint-disable-next-line import/order
import type { DeviceGenRecord } from "./types";

/**
 * 转换制造商
 * @param deviceMfr - 后端 deviceMfr
 * @returns 前端 deviceMfr
 */
export function toDeviceGenRecord(base: BaseDeviceGenRecord): DeviceGenRecord {
  return {
    status: base.status,
    mfr: base.mfr,
    seller: base.seller,
    series: base.series,
    mfrWeek: base.mfrWeek,
    sku: base.sku,
    quantity: base.quantity,
    genAt: base.genAt,
    id: base.id,
    createAt: base.createAt,
    updateAt: base.updateAt,
    createBy: base.createBy,
    updateBy: base.updateBy,
  };
}
