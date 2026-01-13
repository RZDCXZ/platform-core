export type GearCheckInType = "DAILY_FIRST_CHAT" | "DAILY_CHAT_30MIN";
export interface GearCheckInRecord {
  gearId: string;
  type: GearCheckInType;
  checkInAt: Date;
  virtualDeviceId: string;
  userId: string;
  userScope?: string;
  userAgent?: string;
  checkInIp?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListGearCheckInRecordsQuery {
  gearId?: string;
  userId?: string;
  virtualDeviceId?: string;
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "checkInAt"
    | "-checkInAt";
  checkInAt_gt?: string;
  checkInAt_gte?: string;
  checkInAt_lt?: string;
  checkInAt_lte?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  id?: string[];
  type?: GearCheckInType;
  userScope?: string[];
}
