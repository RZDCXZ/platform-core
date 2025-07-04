import type { StockTxn } from "@/features/stock";

export interface Reseller {
  name: string;
  description?: string;
  bu: string;
  lastOutboundTxn?: StockTxn;
  lastOutboundQty?: number;
  lastOutboundAt?: Date;
  totalOutboundQty?: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListResellerQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  id?: string[];
  lastOutboundAt?: Date;
  lastOutboundAt_gt?: Date;
  lastOutboundAt_gte?: Date;
  lastOutboundAt_lt?: Date;
  lastOutboundAt_lte?: Date;
  name?: string;
  name_like?: string;
  bu?: string;
}
export interface CreateResellerDto {
  name: string;
  description?: string;
  bu: string;
}

export interface UpdateResellerDto {
  name?: string;
  description?: string;
  bu?: string;
}
export interface ListResellerByPolicyQuery extends ListResellerQuery {
  scope: string;
}
