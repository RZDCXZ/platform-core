import { Module, NestModule, MiddlewareConsumer } from "@nestjs/common";

import { JwtAuthMiddleware } from "src/auth/jwt-auth.middleware";

import { TusMiddleware } from "./tus.middleware";
import { TusService } from "./tus.service";
import { UploaderController } from "./uploader.controller";
import { UploaderService } from "./uploader.service";

@Module({
  controllers: [UploaderController],
  providers: [UploaderService, TusService],
  exports: [UploaderService, TusService],
})
export class UploaderModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(JwtAuthMiddleware, TusMiddleware).forRoutes("upload-file");
  }
}
