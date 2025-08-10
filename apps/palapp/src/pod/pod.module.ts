import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";

import { VirtualDeviceModule } from "src/virtual-device";

import { LoadPodMiddleware } from "./pod-load.middleware";
import { PodOwnershipGuard } from "./pod-ownership.guard";
import { PodController } from "./pod.controller";
import { PodService } from "./pod.service";

@Module({
  imports: [VirtualDeviceModule],
  controllers: [PodController],
  providers: [PodService, LoadPodMiddleware, PodOwnershipGuard],
  exports: [PodService],
})
export class PodModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoadPodMiddleware)
      .forRoutes(PodController);
  }
}
