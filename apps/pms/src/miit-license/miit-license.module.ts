import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { MIITLicense, MIITLicenseSchema } from "./entities/miit-license.entity";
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
  ],
  controllers: [MIITLicenseController],
  providers: [MIITLicenseService],
  exports: [MIITLicenseService],
})
export class MIITLicenseModule {}
