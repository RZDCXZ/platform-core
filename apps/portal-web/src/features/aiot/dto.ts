import type { GearStateResult } from "./type";
import type { GearStateResult as BaseGearStateResult } from "@haivivi/aiot-sdk-ts-fetch";

export function toGearStateResult(
  stateResult: BaseGearStateResult,
): GearStateResult {
  return {
    state: stateResult.state,
    stats: stateResult.stats,
  };
}
