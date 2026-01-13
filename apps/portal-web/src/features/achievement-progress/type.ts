import { Achievement } from "../achievement";
import { AchievementType } from "../achievement-type";
import { VirtualDevice } from "../virtual-devices";
export type ProgressStatus = "UNFINISHED" | "FINISHED" | "SEALED";
export interface AchievementProgress {
  status: ProgressStatus;
  uid: string;
  userScope?: string;
  virtualDevice: VirtualDevice;
  achievement: Achievement;
  achievementType: AchievementType;
  progress?: number;
  finishedNo?: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListAchievementProgressQuery {
  uid?: string;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  achievementId?: string;
  achievementTypeId?: string;
  virtualDeviceId?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  id?: string[];
  progress?: number;
  progress_lt?: number;
  status?: ProgressStatus;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  userScope?: string;
}
