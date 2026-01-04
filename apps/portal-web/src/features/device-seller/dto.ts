import type { DeviceSeller } from "./types";
import type { DeviceSeller as BaseDeviceSeller } from "@haivivi/pms-sdk-ts-fetch";

/**
 * 许可证类型选项
 */
export const licenseTypeOptions = [{ label: "MIIT", value: "MIIT" }];

/**
 * 转换销售渠道
 * @param deviceSeller - 后端 deviceSeller
 * @returns 前端 deviceSeller
 */
export function toDeviceSeller(deviceSeller: BaseDeviceSeller): DeviceSeller {
  return {
    licenseType: deviceSeller.licenseType,
    sellerName: deviceSeller.sellerName,
    sellerNo: deviceSeller.sellerNo,
    id: deviceSeller.id,
    createAt: deviceSeller.createAt,
    updateAt: deviceSeller.updateAt,
  };
}
