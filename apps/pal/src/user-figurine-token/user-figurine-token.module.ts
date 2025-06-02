import { Module, forwardRef } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AccessPolicyModule } from "src/access-policy";
import { AuthModule } from "src/auth";
import { DeviceLogModule } from "src/device-log";
import { Figurine, FigurineModule, FigurineSchema } from "src/figurine";
import { FigurineCardModule } from "src/figurine-card";
import { MembershipModule } from "src/membership";

import {
  UserFigurineToken,
  UserFigurineTokenSchema,
} from "./entities/user-figurine-token.entity";
import { UserFigurineTokenController } from "./user-figurine-token.controller";
import { UserFigurineTokenService } from "./user-figurine-token.service";
@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: UserFigurineToken.name,
        schema: UserFigurineTokenSchema,
      },
      {
        name: Figurine.name,
        schema: FigurineSchema,
      },
    ]),
    AuthModule,
    FigurineModule,
    forwardRef(() => FigurineCardModule),
    MembershipModule,
    DeviceLogModule,
    forwardRef(() => AccessPolicyModule),
  ],
  controllers: [UserFigurineTokenController],
  providers: [UserFigurineTokenService],
  exports: [UserFigurineTokenService],
})
export class UserFigurineTokenModule {}
