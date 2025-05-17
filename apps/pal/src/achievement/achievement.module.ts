import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { AchievementController } from "./achievement.controller";
import { AchievementService } from "./achievement.service";
import { Achievement, AchievementSchema } from "./entities/achievement.entity";

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Achievement.name,
        schema: AchievementSchema,
      },
    ]),
  ],
  controllers: [AchievementController],
  providers: [AchievementService],
  exports: [AchievementService],
})
export class AchievementModule {}
