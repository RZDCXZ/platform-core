import { IsOptional, IsString } from "class-validator";

export class AggHourlyCharAggDto {
  /**
    起始时间
   */
  @IsOptional()
  @IsString()
  aggregate_gte?: Date;

  /**
   * 起始时间大于
   */
  @IsOptional()
  @IsString()
  aggregate_gt?: Date;

  /**
   * 起始时间小于
   */
  @IsOptional()
  @IsString()
  aggregate_lt?: Date;

  /**
   * 起始时间小于等于
   */
  @IsOptional()
  @IsString()
  aggregate_lte?: Date;
}
