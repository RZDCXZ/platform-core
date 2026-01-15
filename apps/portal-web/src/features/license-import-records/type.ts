import type { Partner } from "../partner";

export type LicenseImportStatus =
  | "PENDING"
  | "PROCESSING"
  | "SUCCESS"
  | "FAILED";

export type LicenseImportResultDoc = {
  total: number;
  success: number;
  failed: number;
};

export type LicenseImportRecord = {
  status?: LicenseImportStatus;
  input: string;
  filename: string;
  result?: LicenseImportResultDoc;
  log?: string;
  partner: Partner;
  id: string;
  createAt?: Date;
  submitted?: boolean;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
};

export type ListLicenseImportRecordQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  partnerId?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
};

export type CreateLicenseImportRecordData = {
  partnerId: string;
  input: string;
  filename: string;
};

export interface UpdateLicenseImportRecordDto {
  status?: LicenseImportStatus;
  partnerId?: string;
  input?: string;
  filename?: string;
  result?: LicenseImportResultDoc;
  log?: string;
  submitted?: boolean;
}
