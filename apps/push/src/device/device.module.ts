import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Project, ProjectSchema } from "src/project/entities/project.entity";
import { ProjectModule } from "src/project/project.module";
import {
  Provider,
  ProviderSchema,
} from "src/provider/entities/provider.entity";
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
      {
        name: Project.name,
        schema: ProjectSchema,
      },
      {
        name: Provider.name,
        schema: ProviderSchema,
      },
    ]),
    ProjectModule,
    ProviderModule,
    RecipientModule,
  ],
  controllers: [DeviceController],
  providers: [DeviceService],
  exports: [DeviceService],
})
export class DeviceModule {}
