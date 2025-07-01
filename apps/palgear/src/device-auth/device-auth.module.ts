import { Module } from "@nestjs/common";

import { AuthClientModule } from "src/auth-client";
import { PalClientModule } from "src/pal-client";

import { DeviceAuthController } from "./device-auth.controller";
import { DeviceAuthService } from "./device-auth.service";

@Module({
  imports: [AuthClientModule, PalClientModule],
  controllers: [DeviceAuthController],
  providers: [DeviceAuthService],
})
export class DeviceAuthModule {}
