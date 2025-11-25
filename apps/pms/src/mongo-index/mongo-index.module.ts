import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  Counter,
  CounterSchema,
} from "src/counter/entities/counter.entity";
import {
  StockSnapshot,
  StockSnapshotSchema,
} from "src/data-aggregation/entities/stock-snapshot.entity";
import { Device, DeviceSchema } from "src/device/entities/device.entity";
import {
  DeviceMfr,
  DeviceMfrSchema,
} from "src/device-mfr/entities/device-mfr.entity";
import {
  DeviceSeller,
  DeviceSellerSchema,
} from "src/device-seller/entities/device-seller.entity";
import {
  DeviceSeries,
  DeviceSeriesSchema,
} from "src/device-series/entities/device-series.entity";
import {
  Material,
  MaterialSchema,
} from "src/material/entities/material.entity";
import {
  MIITLicense,
  MIITLicenseSchema,
} from "src/miit-license/entities/miit-license.entity";
import {
  Product,
  ProductSchema,
} from "src/product/entities/product.entity";
import {
  Reseller,
  ResellerSchema,
} from "src/reseller/entities/reseller.entity";
import {
  Supplier,
  SupplierSchema,
} from "src/supplier/entities/supplier.entity";

import { IndexSyncService } from "./index-sync.service";

/**
 * MongoDB 索引同步模块
 * 在应用启动时自动检测并同步数据库索引
 */
@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Supplier.name, schema: SupplierSchema },
      { name: Material.name, schema: MaterialSchema },
      { name: Reseller.name, schema: ResellerSchema },
      { name: Product.name, schema: ProductSchema },
      { name: MIITLicense.name, schema: MIITLicenseSchema },
      { name: Device.name, schema: DeviceSchema },
      { name: DeviceSeries.name, schema: DeviceSeriesSchema },
      { name: DeviceSeller.name, schema: DeviceSellerSchema },
      { name: DeviceMfr.name, schema: DeviceMfrSchema },
      { name: StockSnapshot.name, schema: StockSnapshotSchema },
      { name: Counter.name, schema: CounterSchema },
    ]),
  ],
  providers: [IndexSyncService],
  exports: [IndexSyncService],
})
export class MongoIndexModule {}
