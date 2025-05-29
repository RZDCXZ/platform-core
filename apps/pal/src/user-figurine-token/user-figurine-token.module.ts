import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { Figurine, FigurineModule, FigurineSchema } from "src/figurine";
import { UserModule } from "src/user";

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
    UserModule,
    FigurineModule,
  ],
  controllers: [UserFigurineTokenController],
  providers: [UserFigurineTokenService],
  exports: [UserFigurineTokenService],
})
export class UserFigurineTokenModule {}
