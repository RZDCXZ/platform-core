export interface ErpSyncTemplateConfig {
  name: string;
  source: string;
  headers: string[];
}

export interface ErpSyncConfig {
  template: ErpSyncTemplateConfig;
}
