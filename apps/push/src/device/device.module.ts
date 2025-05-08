import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AuthClientModule } from "src/auth-client";
import { ProjectModule } from "src/project/project.module";
import { ProviderModule } from "src/provider/provider.module";
import { RecipientModule } from "src/recipient/recipient.module";

import { DeviceController } from "./device.controller";
import { DeviceService } from "./device.service";
import { Device, DeviceSchema } from "./entities/device.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Device.name,
        schema: DeviceSchema,
      },
    ]),
    ProjectModule,
    DeviceModule,
    ProviderModule,
    RecipientModule,
    AuthClientModule,
  ],
  controllers: [DeviceController],
  providers: [DeviceService],
  exports: [DeviceService],
})
export class DeviceModule {}
