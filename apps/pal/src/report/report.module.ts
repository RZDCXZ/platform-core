import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { DeviceLogModule } from "src/device-log";
import { UserModule } from "src/user";
import { VirtualDeviceModule } from "src/virtual-device";

import { Report, ReportSchema } from "./entities/report.entity";
import { ReportController } from "./report.controller";
import { ReportService } from "./report.service";

@Module({
  imports: [
    DeviceLogModule,
    MongooseModule.forFeature([
      {
        name: Report.name,
        schema: ReportSchema,
      },
    ]),
    UserModule,
    VirtualDeviceModule,
  ],
  controllers: [ReportController],
  providers: [ReportService],
  exports: [ReportService],
})
export class ReportModule {}
