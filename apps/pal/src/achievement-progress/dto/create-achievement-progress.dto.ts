import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import {
  AchievementProgressDoc,
  ProgressStatus,
} from "../entities/achievement-progress.entity";

export class CreateAchievementProgressDto extends OmitType(
  AchievementProgressDoc,
  [
    "achievement",
    "achievementType",
    "virtualDevice",
    "status",
    "finishedNo",
    "userScope",
  ] as const,
) {
  @IsNotEmpty()
  @IsMongoId()
  achievementId: string;

  @IsNotEmpty()
  @IsMongoId()
  achievementTypeId: string;

  @IsNotEmpty()
  @IsMongoId()
  virtualDeviceId: string;

  @IsNotEmpty()
  @ApiProperty({
    enum: ProgressStatus,
    enumName: "ProgressStatus",
  })
  status: ProgressStatus;
}
