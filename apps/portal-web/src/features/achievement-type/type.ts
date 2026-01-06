export type AchievementType = {
  name: string;
  displayOrder?: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
};

export interface ListAchievementTypeQuery {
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
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  displayOrder_gt?: number;
  id?: Array<string>;
  name?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}
