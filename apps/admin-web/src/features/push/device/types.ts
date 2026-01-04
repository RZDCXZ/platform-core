import { PushProject } from "../project/types";

export type DevicePlatform = "iOS" | "Android" | "HarmonyOS";

export interface PushDevice {
  id?: string;
  userId: string;
  project: PushProject;
  provider: {
    id: string;
    name: string;
    key: string;
    type: string;
    status?: string;
  };
  platform?: DevicePlatform;
  deviceToken?: string;
  deviceModel?: string;
  lastActiveTime?: Date;
  deleteAt?: Date;
  deleteBy?: string;
  createAt: Date;
  updateAt: Date;
  createby: string;
  updateBy: string;
}

export interface ListDeviceQuery {
  id?: string;
  project?: PushProject;
  projectId?: string;
  userId?: string;
  providerId?: string;
  createAt?: Date;
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lte?: string;
  createAt_lt?: string;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
}

export interface CreateDeviceDto {
  projectKey?: string;
  userId?: string;
  providerKey?: string;
  platform?: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deviceToken?: string;
  deviceModel?: string;
  lastActiveTime?: Date;
  deleteAt?: Date;
}
export type UpdateDeviceDto = {
  userId?: string;
  providerKey?: string;
  deviceToken?: string;
  platform?: string;
  deviceModel?: string;
  projectKey?: string;
  lastActiveTime?: Date;
};
