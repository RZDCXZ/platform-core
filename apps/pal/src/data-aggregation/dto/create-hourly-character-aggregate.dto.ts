import { OmitType } from '@nestjs/swagger';

import { HourlyCharAggDoc } from '../entities/hourly-character-aggregate.entity';

export class CreateHourlyCharAggDto extends OmitType(
  HourlyCharAggDoc,
  [] as const,
) {}
