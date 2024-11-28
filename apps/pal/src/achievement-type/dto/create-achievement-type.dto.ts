import { OmitType } from '@nestjs/swagger';

import { AchievementTypeDoc } from '../entities/achievement-type.entity';

export class CreateAchievementTypeDto extends OmitType(
  AchievementTypeDoc,
  [] as const,
) {}
