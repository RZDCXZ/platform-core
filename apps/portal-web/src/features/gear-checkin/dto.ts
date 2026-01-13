import type { GearCheckInRecord } from "./type";
import type { GearCheckInRecord as BaseGearCheckInRecord } from "@haivivi/pal-sdk-ts-fetch";

export function toGearCheckInRecord(
  gearCheckInRecord: BaseGearCheckInRecord,
): GearCheckInRecord {
  return {
    gearId: gearCheckInRecord.gearId,
    type: gearCheckInRecord.type,
    checkInAt: gearCheckInRecord.checkInAt,
    virtualDeviceId: gearCheckInRecord.virtualDeviceId,
    userId: gearCheckInRecord.userId,
    userScope: gearCheckInRecord.userScope,
    userAgent: gearCheckInRecord.userAgent,
    checkInIp: gearCheckInRecord.checkInIp,
    id: gearCheckInRecord.id,
    createAt: gearCheckInRecord.createAt,
    updateAt: gearCheckInRecord.updateAt,
    createBy: gearCheckInRecord.createBy,
    updateBy: gearCheckInRecord.updateBy,
  };
}
