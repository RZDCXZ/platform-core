import { Type } from "class-transformer";
import { IsNotEmpty, IsNumber } from "class-validator";

import { GearStats } from "../entities/gear-stats.entity";

export class GearStatsDto extends GearStats {
  /**
   * version, state 字段的结构版本，当前为 1.
   */
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  version: number;
}
