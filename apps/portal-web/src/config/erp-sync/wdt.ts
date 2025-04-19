import type { ErpSyncConfig } from '@/types/erp-sync';

export const erpSyncWdtConfig: ErpSyncConfig = {
  template: {
    name: '旺店通委外序列记录',
    source: 'WDT',
    headers: [
      'SN码',
      // "序列号类型",
      // "商家编码",
      // "货品名称",
      // "货品编码",
      '仓库',
      '业务类型',
      // "源单号",
      // "业务单号",
      // "外部单号",
      '时间',
      '原始单号',
      // "物流单号",
      '店铺',
    ],
  },
};
