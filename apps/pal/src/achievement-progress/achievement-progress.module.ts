import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";

import { DeviceLogModule } from "src/device-log";
import { UserModule } from "src/user";

import { AchievementProgressController } from "./achievement-progress.controller";
import { AchievementProgressService } from "./achievement-progress.service";
import {
  AchievementProgress,
  AchievementProgressSchema,
} from "./entities/achievement-progress.entity";

@Module({
  imports: [
    DeviceLogModule,
    MongooseModule.forFeature([
      {
        name: AchievementProgress.name,
        schema: AchievementProgressSchema,
      },
    ]),
    UserModule,
  ],
  controllers: [AchievementProgressController],
  providers: [AchievementProgressService],
  exports: [AchievementProgressService],
})
export class AchievementProgressModule {}
