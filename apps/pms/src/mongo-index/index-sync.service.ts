import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import {
  BaseIndexSyncService,
  IndexSyncOptions,
} from "@repo/shared-module/index-sync/index";
import { Model } from "mongoose";

import { settings } from "src/config";
import { Counter } from "src/counter/entities/counter.entity";
import { StockSnapshot } from "src/data-aggregation/entities/stock-snapshot.entity";
import { Device } from "src/device/entities/device.entity";
import { DeviceMfr } from "src/device-mfr/entities/device-mfr.entity";
import { DeviceSeller } from "src/device-seller/entities/device-seller.entity";
import { DeviceSeries } from "src/device-series/entities/device-series.entity";
import { Material } from "src/material/entities/material.entity";
import { MIITLicense } from "src/miit-license/entities/miit-license.entity";
import { Product } from "src/product/entities/product.entity";
import { Reseller } from "src/reseller/entities/reseller.entity";
import { Supplier } from "src/supplier/entities/supplier.entity";

@Injectable()
export class IndexSyncService extends BaseIndexSyncService {
  constructor(
    @InjectModel(Supplier.name) private supplierModel: Model<Supplier>,
    @InjectModel(Material.name) private materialModel: Model<Material>,
    @InjectModel(Reseller.name) private resellerModel: Model<Reseller>,
    @InjectModel(Product.name) private productModel: Model<Product>,
    @InjectModel(MIITLicense.name)
    private miitLicenseModel: Model<MIITLicense>,
    @InjectModel(Device.name) private deviceModel: Model<Device>,
    @InjectModel(DeviceSeries.name)
    private deviceSeriesModel: Model<DeviceSeries>,
    @InjectModel(DeviceSeller.name)
    private deviceSellerModel: Model<DeviceSeller>,
    @InjectModel(DeviceMfr.name) private deviceMfrModel: Model<DeviceMfr>,
    @InjectModel(StockSnapshot.name)
    private stockSnapshotModel: Model<StockSnapshot>,
    @InjectModel(Counter.name) private counterModel: Model<Counter>,
  ) {
    super();
  }

  protected getModels(): Model<any>[] {
    return [
      this.supplierModel,
      this.materialModel,
      this.resellerModel,
      this.productModel,
      this.miitLicenseModel,
      this.deviceModel,
      this.deviceSeriesModel,
      this.deviceSellerModel,
      this.deviceMfrModel,
      this.stockSnapshotModel,
      this.counterModel,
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
