import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { APP_INTERCEPTOR } from "@nestjs/core";

import { RedisModule } from "src/redis/redis.module";
import { VirtualDeviceModule } from "src/virtual-device";
import { VirtualDevicePermissionInterceptor } from "src/virtual-device/interceptors/virtual-device-permission.interceptor";

import { LoadPodMiddleware } from "./pod-load.middleware";
import { PodOwnershipGuard } from "./pod-ownership.guard";
import { PodController } from "./pod.controller";
import { PodService } from "./pod.service";

@Module({
  imports: [VirtualDeviceModule, RedisModule],
  controllers: [PodController],
  providers: [
    PodService,
    LoadPodMiddleware,
    PodOwnershipGuard,
    {
      provide: APP_INTERCEPTOR,
      useClass: VirtualDevicePermissionInterceptor,
    },
  ],
  exports: [PodService],
})
export class PodModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoadPodMiddleware).forRoutes(PodController);
  }
}
