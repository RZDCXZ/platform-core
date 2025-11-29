import { Type } from "class-transformer";
import {
  IsDate,
  IsNotEmpty,
} from "class-validator";

export class FixGearEventsPointsDto {
  /**
   * 开始时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  start: Date;

  /**
   * 结束时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  end: Date;
}
