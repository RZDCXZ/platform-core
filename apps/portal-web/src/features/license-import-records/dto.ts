import type { LicenseImportRecord, LicenseImportStatus } from "./type";
import type { LicenseImportRecord as BaseLicenseImportRecord } from "@haivivi/portal-sdk-ts-fetch";

export function toLicenseImportRecord(
  licenseImportRecord: BaseLicenseImportRecord,
): LicenseImportRecord {
  return {
    status: licenseImportRecord.status,
    input: licenseImportRecord.input,
    filename: licenseImportRecord.filename,
    result: licenseImportRecord.result,
    log: licenseImportRecord.log,
    partner: licenseImportRecord.partner,
    id: licenseImportRecord.id,
    submitted: licenseImportRecord.submitted,
    createAt: licenseImportRecord.createAt,
    updateAt: licenseImportRecord.updateAt,
    createBy: licenseImportRecord.createBy,
    updateBy: licenseImportRecord.updateBy,
  };
}

export const LicenseImportStatusUiList = [
  {
    value: "PENDING",
    text: "待处理",
  },
  {
    value: "PROCESSING",
    text: "处理中",
  },
  {
    value: "SUCCESS",
    text: "已完成",
  },
  {
    value: "FAILED",
    text: "失败",
  },
];

export const toLicenseImportRecordStatusText = (
  status: LicenseImportStatus,
) => {
  const item = LicenseImportStatusUiList.find((i) => i.value === status);
  return item?.text;
};
