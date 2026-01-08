import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import {
  Achievement,
  AchievementSchema,
} from "src/achievement/entities/achievement.entity";

import { AchievementTypeController } from "./achievement-type.controller";
import { AchievementTypeService } from "./achievement-type.service";
import {
  AchievementType,
  AchievementTypeSchema,
} from "./entities/achievement-type.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: AchievementType.name,
        schema: AchievementTypeSchema,
      },
      {
        name: Achievement.name,
        schema: AchievementSchema,
      },
    ]),
  ],
  controllers: [AchievementTypeController],
  providers: [AchievementTypeService],
  exports: [AchievementTypeService],
})
export class AchievementTypeModule {}
