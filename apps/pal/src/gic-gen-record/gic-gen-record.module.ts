import { BullModule } from "@nestjs/bull";
import { forwardRef, Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_GIC_GEN_RECORD } from "src/config/constants";
import { GeneralCampaignModule } from "src/general-campaign";
import { GiftCard, GiftCardModule, GiftCardSchema } from "src/gift-card";
import { PlanModule } from "src/plan";

import {
  GicGenRecord,
  GicGenRecordSchema,
} from "./entities/gic-gen-record.entity";
import { GicGenRecordController } from "./gic-gen-record.controller";
import { GicGenRecordProcessor } from "./gic-gen-record.processor";
import { GicGenRecordService } from "./gic-gen-record.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: GicGenRecord.name,
        schema: GicGenRecordSchema,
      },
      {
        name: GiftCard.name,
        schema: GiftCardSchema,
      },
    ]),
    BullModule.registerQueue({
      name: JOB_GIC_GEN_RECORD,
    }),
    GeneralCampaignModule,
    PlanModule,
    forwardRef(() => GiftCardModule),
  ],
  controllers: [GicGenRecordController],
  providers: [GicGenRecordService, GicGenRecordProcessor],
  exports: [GicGenRecordService],
})
export class GicGenRecordModule {}
