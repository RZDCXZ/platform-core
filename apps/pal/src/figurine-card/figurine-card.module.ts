import { Module, forwardRef } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AccessPolicyModule } from "src/access-policy";
import { AuthClientModule } from "src/auth-client";
import { DeviceLogModule } from "src/device-log";
import { Figurine, FigurineModule, FigurineSchema } from "src/figurine";
import { MembershipModule } from "src/membership";
import { UserFigurineTokenModule } from "src/user-figurine-token";
import {
  UserFigurineToken,
  UserFigurineTokenSchema,
} from "src/user-figurine-token/entities/user-figurine-token.entity";

import {
  FigurineCard,
  FigurineCardSchema,
} from "./entities/figurine-card.entity";
import { FigurineCardController } from "./figurine-card.controller";
import { FigurineCardService } from "./figurine-card.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: FigurineCard.name,
        schema: FigurineCardSchema,
      },
      {
        name: Figurine.name,
        schema: FigurineSchema,
      },
      {
        name: UserFigurineToken.name,
        schema: UserFigurineTokenSchema,
      },
    ]),
    FigurineModule,
    forwardRef(() => UserFigurineTokenModule),
    DeviceLogModule,
    MembershipModule,
    AuthClientModule,
    forwardRef(() => AccessPolicyModule),
  ],
  controllers: [FigurineCardController],
  providers: [FigurineCardService],
  exports: [FigurineCardService],
})
export class FigurineCardModule {}
