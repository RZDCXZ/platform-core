import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { PartnerModule } from "src/partner";

import {
  LicenseImportRecord,
  LicenseImportRecordSchema,
} from "./entities/license-import-record.entity";
import { LicenseImportRecordController } from "./license-import-record.controller";
import { LicenseImportRecordService } from "./license-import-record.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: LicenseImportRecord.name,
        schema: LicenseImportRecordSchema,
      },
    ]),
    PartnerModule,
  ],
  controllers: [LicenseImportRecordController],
  providers: [LicenseImportRecordService],
  exports: [LicenseImportRecordService],
})
export class LicenseImportRecordModule {}
