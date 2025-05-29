import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_FIGURINE_CARD_GEN_RECORD } from "src/config/constants";
import { Figurine, FigurineModule, FigurineSchema } from "src/figurine";
import { FigurineCardModule } from "src/figurine-card";

import {
  FigurineCardGenRecord,
  FigurineCardGenRecordSchema,
} from "./entities/figurine-card-gen-record.entity";
import { FigurineCardGenRecordController } from "./figurine-card-gen-record.controller";
import { FigurineCardGenRecordProcessor } from "./figurine-card-gen-record.processor";
import { FigurineCardGenRecordService } from "./figurine-card-gen-record.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: FigurineCardGenRecord.name,
        schema: FigurineCardGenRecordSchema,
      },
      {
        name: Figurine.name,
        schema: FigurineSchema,
      },
    ]),
    BullModule.registerQueue({
      name: JOB_FIGURINE_CARD_GEN_RECORD,
    }),
    FigurineModule,
    FigurineCardModule,
  ],
  controllers: [FigurineCardGenRecordController],
  providers: [FigurineCardGenRecordService, FigurineCardGenRecordProcessor],
  exports: [FigurineCardGenRecordService],
})
export class FigurineCardGenRecordModule {}
