import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import {
  BaseIndexSyncService,
  IndexSyncOptions,
} from "@repo/shared-module/index-sync/index";
import { Model } from "mongoose";

import { settings } from "src/config";
import { ERPSyncRecord } from "src/erp-sync-record/entities/erp-sync-record.entity";
import { LicenseImportRecord } from "src/license-import-record/entities/license-import-record.entity";
import { Partner } from "src/partner/entities/partner.entity";
import { PortalSettings } from "src/portal-settings/entities/portal-settings.entity";
import { Resource } from "src/resource/entities/resource.entity";
import { ResourceLabel } from "src/resource-label/entities/resource-label.entity";
import { ResourcePolicy } from "src/resource-policy/entities/resource-policy.entity";

@Injectable()
export class IndexSyncService extends BaseIndexSyncService {
  constructor(
    @InjectModel(ResourcePolicy.name)
    private resourcePolicyModel: Model<ResourcePolicy>,
    @InjectModel(Resource.name) private resourceModel: Model<Resource>,
    @InjectModel(ResourceLabel.name)
    private resourceLabelModel: Model<ResourceLabel>,
    @InjectModel(PortalSettings.name)
    private portalSettingsModel: Model<PortalSettings>,
    @InjectModel(Partner.name) private partnerModel: Model<Partner>,
    @InjectModel(LicenseImportRecord.name)
    private licenseImportRecordModel: Model<LicenseImportRecord>,
    @InjectModel(ERPSyncRecord.name)
    private erpSyncRecordModel: Model<ERPSyncRecord>,
  ) {
    super();
  }

  protected getModels(): Model<any>[] {
    return [
      this.resourcePolicyModel,
      this.resourceModel,
      this.resourceLabelModel,
      this.portalSettingsModel,
      this.partnerModel,
      this.licenseImportRecordModel,
      this.erpSyncRecordModel,
    ];
  }

  /**
   * 配置选项
   */
  protected getOptions(): IndexSyncOptions {
    const indexSync = settings.mongo.indexSync;

    return {
      enabled: indexSync.enabled,
      failOnError:
        indexSync.failOnError ?? process.env.NODE_ENV !== "production",
    };
  }
}
