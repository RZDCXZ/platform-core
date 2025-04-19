import type { Partner } from "@/features/partner";
import type { ErpSyncConfig } from "@/types/erp-sync";

export type SyncSource = "WDT";
export type SyncStatus = "PENDING" | "SYNCING" | "SUCCESS" | "FAILED";
export interface SyncResultDoc {
  total: number;
  success: number;
  failed: number;
}
export interface ERPSyncRecord {
  source: SyncSource;
  status?: SyncStatus;
  input: string;
  result?: SyncResultDoc;
  log?: string;
  partner: Partner;
  id: string;
  filename: string;
  createAt?: Date;
  updateAt?: Date;
}
export interface ListErpSyncRecordQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  partnerId?: string;
}
export interface CreateERPSyncRecordDto {
  source: SyncSource;
  partnerId: string;
  input: string;
  filename: string;
}

export interface UpdateERPSyncRecordDto {
  source?: SyncSource;
  input?: string;
  partnerId?: string;
  filename?: string;
}

export interface ErpSyncTemplateOption {
  text: string;
  value: SyncSource;
  data: ErpSyncConfig;
}
