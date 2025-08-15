import { BullModule } from "@nestjs/bull";
import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_LICENSE_IMPORT } from "src/config/constants";

import { MIITLicense, MIITLicenseSchema } from "./entities/miit-license.entity";
import { LicenseImportProcessor } from "./license-import.processor";
import { LicenseImportScheduleService } from "./license-import.schedule.service";
import { MIITLicenseController } from "./miit-license.controller";
import { MIITLicenseService } from "./miit-license.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: MIITLicense.name,
        schema: MIITLicenseSchema,
      },
    ]),
    BullModule.registerQueue({
      name: JOB_LICENSE_IMPORT,
    }),
  ],
  controllers: [MIITLicenseController],
  providers: [
    MIITLicenseService,
    LicenseImportProcessor,
    LicenseImportScheduleService,
  ],
  exports: [MIITLicenseService],
})
export class MIITLicenseModule {}
