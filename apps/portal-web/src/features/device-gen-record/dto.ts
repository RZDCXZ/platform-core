import type { DeviceGenRecord, DeviceGenRecordStatus } from "./types";
import type { DeviceGenRecord as BaseDeviceGenRecord } from "@haivivi/pms-sdk-ts-fetch";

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
    guaranteeDays: base.guaranteeDays,
    type: base.type,
    description: base.description,
    genAt: base.genAt,
    id: base.id,
    createAt: base.createAt,
    updateAt: base.updateAt,
    createBy: base.createBy,
    updateBy: base.updateBy,
  };
}

const deviceGenRecordStatusOptions: {
  text: string;
  value: DeviceGenRecordStatus;
}[] = [
  { text: "进行中", value: "DOING" },
  { text: "已完成", value: "DONE" },
  { text: "失败", value: "ERROR" },
];

export function getDeviceGenRecordStatusText(status?: DeviceGenRecordStatus) {
  const DeviceGenRecordStatus = status ?? "DOING";
  return (
    deviceGenRecordStatusOptions.find((option) => option.value === status)
      ?.text ?? DeviceGenRecordStatus
  );
}
