import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PartnerModule } from "src/partner";
import { PmsClientModule } from "src/pms-client";

import {
  ERPSyncRecord,
  ERPSyncRecordSchema,
} from "./entities/erp-sync-record.entity";
import { ERPSyncRecordController } from "./erp-sync-record.controller";
import { ERPSyncRecordService } from "./erp-sync-record.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ERPSyncRecord.name,
        schema: ERPSyncRecordSchema,
      },
    ]),
    PartnerModule,
    PmsClientModule,
  ],
  controllers: [ERPSyncRecordController],
  providers: [ERPSyncRecordService],
  exports: [ERPSyncRecordService],
})
export class ERPSyncRecordModule {}
