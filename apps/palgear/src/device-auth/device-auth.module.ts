import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { DeviceAuthController } from "./device-auth.controller";
import { DeviceAuthService } from "./device-auth.service";

@Module({
  imports: [PalClientModule],
  controllers: [DeviceAuthController],
  providers: [DeviceAuthService],
})
export class DeviceAuthModule {}
