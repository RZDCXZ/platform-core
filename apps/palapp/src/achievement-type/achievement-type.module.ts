import { Module } from "@nestjs/common";

import { PalClientModule } from "src/pal-client";

import { AchievementTypeController } from "./achievement-type.controller";
import { AchievementTypeService } from "./achievement-type.service";

@Module({
  imports: [PalClientModule],
  controllers: [AchievementTypeController],
  providers: [AchievementTypeService],
  exports: [AchievementTypeService],
})
export class AchievementTypeModule {}
