import { GearStateResult } from "@haivivi/aiot-sdk-ts-fetch";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import { IsOptional } from "class-validator";

import { PalAppGearState } from "./gear-state.entity";
import { PalAppGearStats } from "./gear-stats.entity";

export class PalAppGearStateResult {
  /**
   * state
   */
  @IsOptional()
  @Type(() => PalAppGearState)
  state?: PalAppGearState;

  /**
   * stats
   */
  @IsOptional()
  @Type(() => PalAppGearStats)
  stats?: PalAppGearStats;

  static transToInstance(result: GearStateResult) {
    if (!result) return null;
    const palAppGearStateResult = new PalAppGearStateResult();
    palAppGearStateResult.state = result.state;
    palAppGearStateResult.stats = result.stats;
    return removeUndefinedProperties(palAppGearStateResult);
  }
}
