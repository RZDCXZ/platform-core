import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { CounterModule } from "src/counter";

import { DeviceMfrController } from "./device-mfr.controller";
import { DeviceMfrService } from "./device-mfr.service";
import { DeviceMfr, DeviceMfrSchema } from "./entities/device-mfr.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: DeviceMfr.name,
        schema: DeviceMfrSchema,
      },
    ]),
    CounterModule,
  ],
  controllers: [DeviceMfrController],
  providers: [DeviceMfrService],
  exports: [DeviceMfrService],
})
export class DeviceMfrModule {}
