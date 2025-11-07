import { Campaign } from "@/features/campaign";
export interface ListDgcGenRecordsQuery {
  campaignId?: string;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gte?: Date;
  createAt_gt?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  limit?: number;
  offset?: number;
  count?: boolean;
}
export interface DgcGenRecord {
  campaign: Campaign;
  tags?: string[];
  quantity: number;
  id: string;
  createAt?: Date;
}

export interface CreateDgcGenRecordDto {
  campaignId: string;
  tags?: string[];
  quantity: number;
};
