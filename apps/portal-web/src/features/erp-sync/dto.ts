import { erpSyncWdtConfig } from "@/config/erp-sync/wdt";

import type {
  ERPSyncRecord,
  ErpSyncTemplateOption,
  SyncSource,
  SyncStatus,
} from "./types";
import type { ERPSyncRecord as BaseERPSyncRecord } from "@haivivi/portal-sdk-ts-fetch";

export function toERPSyncRecord(
  erpSyncRecord: BaseERPSyncRecord,
): ERPSyncRecord {
  return {
    source: erpSyncRecord.source,
    status: erpSyncRecord.status,
    filename: erpSyncRecord.filename,
    input: erpSyncRecord.input,
    result: erpSyncRecord.result,
    log: erpSyncRecord.log,
    partner: erpSyncRecord.partner,
    id: erpSyncRecord.id,
    createAt: erpSyncRecord.createAt,
    updateAt: erpSyncRecord.updateAt,
  };
}

export const ERPStatusUiList = [
  {
    value: "PENDING",
    text: "待处理",
  },
  {
    value: "SYNCING",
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
// 导入状态文本转换
export const toERPSyncRecordStatusText = (status: SyncStatus) => {
  const item = ERPStatusUiList.find((i) => i.value === status);
  return item?.text;
};

export const erpSyncTemplateUiList: ErpSyncTemplateOption[] = [
  {
    text: erpSyncWdtConfig.template.name,
    value: "WDT",
    data: erpSyncWdtConfig,
  },
];

// 同步来源文本转换
export const toERPSyncRecordSourceText = (source: SyncSource) =>
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- 这里暂时只有一个选项
  erpSyncTemplateUiList.find((item) => item.value === source)?.text;
