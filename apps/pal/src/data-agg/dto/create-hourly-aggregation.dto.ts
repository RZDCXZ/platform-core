import { OmitType } from "@nestjs/swagger";

import { HourlyAggregationDoc } from "../entities/hourly-aggregation.entity";

export class CreateHourlyAggregationDto extends OmitType(
  HourlyAggregationDoc,
  [] as const,
) {}
