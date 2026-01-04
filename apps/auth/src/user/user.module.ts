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
import { NamespaceModule } from "src/namespace";

import { User, UserSchema } from "./entities/user.entity";
import { PhoneQuickAuthService } from "./phone-quick-auth.service";
import { IdentityProviderFactory } from "./providers";
import { LoadUserMiddleware } from "./user-load.middleware";
import { UserController } from "./user.controller";
import { UserService } from "./user.service";
import { VerifyIdentityService } from "./verify-identity.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
    ]),
    forwardRef(() => NamespaceModule),
    BullModule.registerQueue({
      name: JOB_SYNC_RECIPIENT,
    }),
  ],
  controllers: [UserController],
  providers: [
    UserService,
    VerifyIdentityService,
    PhoneQuickAuthService,
    IdentityProviderFactory,
  ],
  exports: [UserService, VerifyIdentityService, PhoneQuickAuthService],
})
export class UserModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(LoadUserMiddleware).forRoutes({
      path: "*users/:userId",
      method: RequestMethod.ALL,
    });
  }
}
