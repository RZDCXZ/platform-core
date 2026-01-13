import type { UserCheckInRecord } from "./type";
import type { UserCheckInRecord as BaseUserCheckInRecord } from "@haivivi/pal-sdk-ts-fetch";

export function toUserCheckInRecord(
  userCheckInRecord: BaseUserCheckInRecord,
): UserCheckInRecord {
  return {
    userId: userCheckInRecord.userId,
    type: userCheckInRecord.type,
    checkInAt: userCheckInRecord.checkInAt,
    userScope: userCheckInRecord.userScope,
    userAgent: userCheckInRecord.userAgent,
    checkInIp: userCheckInRecord.checkInIp,
    id: userCheckInRecord.id,
    createAt: userCheckInRecord.createAt,
    updateAt: userCheckInRecord.updateAt,
    createBy: userCheckInRecord.createBy,
    updateBy: userCheckInRecord.updateBy,
  };
}

