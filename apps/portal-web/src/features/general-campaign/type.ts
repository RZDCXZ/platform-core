export interface ListGeneralCampaignQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "expireAt"
    | "-expireAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  "freePlan.id"?: string;
  gtmLabels?: Array<string>;
  id?: Array<string>;
  name?: string;
  name_like?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}

export interface GeneralCampaignFreePlanDoc {
  id: string;
  quantity: number;
}

export interface GeneralCampaign {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  gtmLabels?: Array<string>;
  name: string;
  expireAt: Date;
  freePlan: GeneralCampaignFreePlanDoc;
}

export interface CreateGeneralCampaignDto {
  name: string;
  expireAt: Date;
  planId: string;
  quantity: number;
}

export interface UpdateGeneralCampaignDto {
  name?: string;
  gtmLabels?: Array<string>;
  planId?: string;
  quantity?: number;
  expireAt?: Date;
}
