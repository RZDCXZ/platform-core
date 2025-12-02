import { Module } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";

import { AiotClientModule } from "src/aiot-client";
import { PalClientModule } from "src/pal-client";
import { RedisModule } from "src/redis/redis.module";

import { VirtualDevicePermissionInterceptor } from "./interceptors/virtual-device-permission.interceptor";
import { VirtualDeviceController } from "./virtual-device.controller";
import { VirtualDeviceService } from "./virtual-device.service";

@Module({
  imports: [PalClientModule, AiotClientModule, RedisModule],
  controllers: [VirtualDeviceController],
  providers: [
    VirtualDeviceService,
    {
      provide: APP_INTERCEPTOR,
      useClass: VirtualDevicePermissionInterceptor,
    },
  ],
  exports: [VirtualDeviceService],
})
export class VirtualDeviceModule {}
