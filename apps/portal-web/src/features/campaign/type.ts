export interface ListCampaignQuery {
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gte?: Date;
  createAt_gt?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  limit?: number;
  offset?: number;
  count?: boolean;
  name?: string;
  name_like?: string;
  gtmLabels?: string[];
  "freePlan.id"?: string;
}

export interface FreePlanDoc {
  id: string;
  quantity: number;
}

export interface Campaign {
  gtmLabels?: string[];
  name: string;
  expireAt: Date;
  freePlan: FreePlanDoc;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface CreateCampaignDto {
  name: string;
  expireAt: Date;
  planId: string;
  quantity: number;
}

export interface UpdateCampaignDto {
  gtmLabels?: string[];
  name?: string;
  expireAt?: Date;
  quantity?: number;
  planId?: string;
};
