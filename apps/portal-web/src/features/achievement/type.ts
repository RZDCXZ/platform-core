import { AchievementType } from "../achievement-type";

export type Achievement = {
  name: string;
  summary?: string;
  detail?: string;
  badge?: string;
  badgeInactive?: string;
  displayOrder?: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  achievementType: AchievementType;
  matchingPrompt?: string;
};

export interface CreateAchievementDto {
  name: string;
  summary?: string;
  detail?: string;
  badge?: string;
  badgeInactive?: string;
  displayOrder?: number;
  achievementTypeId: string;
  matchingPrompt?: string;
}

export type UpdateAchievementDto = Partial<CreateAchievementDto>;

export interface ListAchievementQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "displayOrder"
    | "-displayOrder";
  achievementTypeId?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  displayOrder_gt?: number;
  endAt_gt?: Date;
  endAt_gte?: Date;
  endAt_lt?: Date;
  endAt_lte?: Date;
  id?: Array<string>;
  name?: string;
  name_like?: string;
  startAt_gt?: Date;
  startAt_gte?: Date;
  startAt_lt?: Date;
  startAt_lte?: Date;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}
