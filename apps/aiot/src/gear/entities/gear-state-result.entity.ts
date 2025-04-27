import { Type } from "class-transformer";
import { IsOptional } from "class-validator";

import { GearState } from "./gear-state.entity";
import { GearStats } from "./gear-stats.entity";

export class GearStateResult {
  /**
   * state
   */
  @IsOptional()
  @Type(() => GearState)
  state?: GearState;

  /**
   * stats
   */
  @IsOptional()
  @Type(() => GearStats)
  stats?: GearStats;
}
