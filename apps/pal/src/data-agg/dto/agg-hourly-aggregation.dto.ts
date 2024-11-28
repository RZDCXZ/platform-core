import { IsOptional, IsString } from 'class-validator';

export class AggHourlyAggregationDto {
  /**
    起始时间
   */
  @IsOptional()
  @IsString()
  aggregate_gte?: Date;

  /**
   * 结束时间
   */
  @IsOptional()
  @IsString()
  aggregate_lte?: Date;
}
