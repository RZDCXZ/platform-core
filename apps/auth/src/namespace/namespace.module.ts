import { BullModule } from "@nestjs/bull";
import {
  forwardRef,
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { JOB_SYNC_RECIPIENT } from "src/config/constants";
import { PushClientModule } from "src/push-client";
import { UserModule } from "src/user";

import { Namespace, NamespaceSchema } from "./entities/namespace.entity";
import { LoadNamespaceMiddleware } from "./namespace-load.middleware";
import { NamespaceController } from "./namespace.controller";
import { NamespaceService } from "./namespace.service";
import { SyncRecipientProcessor } from "./sync-recipient.processor";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Namespace.name,
        schema: NamespaceSchema,
      },
    ]),
    forwardRef(() => UserModule),
    BullModule.registerQueue({
      name: JOB_SYNC_RECIPIENT,
    }),
    PushClientModule,
  ],
  controllers: [NamespaceController],
  providers: [NamespaceService, SyncRecipientProcessor],
  exports: [NamespaceService],
})
export class NamespaceModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(LoadNamespaceMiddleware)
      .exclude(
        {
          path: "namespaces/@count",
          method: RequestMethod.GET,
        }, // 这里排除的路由
      )
      .forRoutes(
        {
          path: "*namespaces/:namespaceId",
          method: RequestMethod.DELETE,
        },
        {
          path: "*namespaces/:namespaceId",
          method: RequestMethod.PATCH,
        },
        {
          path: "*namespaces/:namespaceIdOrNs",
          method: RequestMethod.GET,
        },
      );
  }
}
