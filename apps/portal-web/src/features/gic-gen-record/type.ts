import { GeneralCampaign } from "@/features/general-campaign";

export type GicGenRecordStatus = "DOING" | "DONE" | "ERROR";
export interface ListGicGenRecordsQuery {
  generalCampaignId?: string;
  week?: string;
  deviceSellerId?: string[];
  deviceMfrId?: string[];
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  limit?: number;
  offset?: number;
  count?: boolean;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  id?: Array<string>;
  status?: GicGenRecordStatus;
  tags?: Array<string>;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}

export interface GicGenRecord {
  status?: GicGenRecordStatus;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  generalCampaign: GeneralCampaign;
  deviceSellerId: string;
  deviceMfrId: string;
  week: string;
  tags?: Array<string>;
  quantity: number;
  inactiveCount?: number;
}

export interface UpdateGicStatusDto {
  isActive: boolean;
}
export type CreateGicGenRecordDto = {
  generalCampaignId: string;
  tags?: Array<string>;
  quantity: number;
  week: string;
  deviceMfrId: string;
  deviceSellerId: string;
};
