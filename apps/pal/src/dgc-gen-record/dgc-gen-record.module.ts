import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CampaignModule } from "src/campaign";
import { JOB_DGC_GEN_RECORD } from "src/config/constants";
import { DeviceGiftCardModule } from "src/device-gift-card";
import { PlanModule } from "src/plan";

import { DgcGenRecordController } from "./dgc-gen-record.controller";
import { DgcGenRecordProcessor } from "./dgc-gen-record.processor";
import { DgcGenRecordService } from "./dgc-gen-record.service";
import {
  DgcGenRecord,
  DgcGenRecordSchema,
} from "./entities/dgc-gen-record.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DgcGenRecord.name,
        schema: DgcGenRecordSchema,
      },
    ]),
    BullModule.registerQueue({
      name: JOB_DGC_GEN_RECORD,
    }),
    CampaignModule,
    PlanModule,
    DeviceGiftCardModule,
  ],
  controllers: [DgcGenRecordController],
  providers: [DgcGenRecordService, DgcGenRecordProcessor],
  exports: [DgcGenRecordService],
})
export class DgcGenRecordModule {}
