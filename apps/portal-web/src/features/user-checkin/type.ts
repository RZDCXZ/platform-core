import type { UserCheckInRecordType } from "@haivivi/pal-sdk-ts-fetch";

export interface UserCheckInRecord {
  userId: string;
  type: UserCheckInRecordType;
  checkInAt: Date;
  userScope?: string;
  userAgent?: string;
  checkInIp?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListUserCheckInRecordsQuery {
  userId?: string;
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
  type?: UserCheckInRecordType;
  userScope?: string[];
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  id?: string[];
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}
