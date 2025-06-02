import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { UserFigurineTokenController } from "./user-figurine-token.controller";
import { UserFigurineTokenService } from "./user-figurine-token.service";

@Module({
  imports: [PalClientModule],
  controllers: [UserFigurineTokenController],
  providers: [UserFigurineTokenService],
  exports: [UserFigurineTokenService],
})
export class UserFigurineTokenModule {}
