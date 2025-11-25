import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  ERPSyncRecord,
  ERPSyncRecordSchema,
} from "src/erp-sync-record/entities/erp-sync-record.entity";
import {
  LicenseImportRecord,
  LicenseImportRecordSchema,
} from "src/license-import-record/entities/license-import-record.entity";
import {
  Partner,
  PartnerSchema,
} from "src/partner/entities/partner.entity";
import {
  PortalSettings,
  PortalSettingsSchema,
} from "src/portal-settings/entities/portal-settings.entity";
import {
  Resource,
  ResourceSchema,
} from "src/resource/entities/resource.entity";
import {
  ResourceLabel,
  ResourceLabelSchema,
} from "src/resource-label/entities/resource-label.entity";
import {
  ResourcePolicy,
  ResourcePolicySchema,
} from "src/resource-policy/entities/resource-policy.entity";

import { IndexSyncService } from "./index-sync.service";

/**
 * MongoDB 索引同步模块
 * 在应用启动时自动检测并同步数据库索引
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ResourcePolicy.name, schema: ResourcePolicySchema },
      { name: Resource.name, schema: ResourceSchema },
      { name: ResourceLabel.name, schema: ResourceLabelSchema },
      { name: PortalSettings.name, schema: PortalSettingsSchema },
      { name: Partner.name, schema: PartnerSchema },
      { name: LicenseImportRecord.name, schema: LicenseImportRecordSchema },
      { name: ERPSyncRecord.name, schema: ERPSyncRecordSchema },
    ]),
  ],
  providers: [IndexSyncService],
  exports: [IndexSyncService],
})
export class MongoIndexModule {}

