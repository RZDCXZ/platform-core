import type { Gear, GearStateResult } from "./type";
import type {
  Gear as BaseGear,
  GearStateResult as BaseGearStateResult,
} from "@haivivi/aiot-sdk-ts-fetch";

export function toGearStateResult(
  stateResult: BaseGearStateResult,
): GearStateResult {
  return {
    state: stateResult.state,
    stats: stateResult.stats,
  };
}

export function toGear(gear: BaseGear): Gear {
  return {
    createBy: gear.createBy,
    updateBy: gear.updateBy,
    projectId: gear.projectId,
    eid: gear.eid,
    sn: gear.sn,
    bindTo: gear.bindTo,
    data: gear.data,
    firstSeenIp: gear.firstSeenIp,
    firstSeenAt: gear.firstSeenAt,
    lastSeenIp: gear.lastSeenIp,
    lastSeenAt: gear.lastSeenAt,
    userScope: gear.userScope,
    id: gear.id,
    createAt: gear.createAt,
    updateAt: gear.updateAt,
  };
}
