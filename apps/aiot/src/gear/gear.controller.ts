import { Controller } from "@nestjs/common";
import {
  Ctx,
  MessagePattern,
  MqttContext,
  Payload,
} from "@nestjs/microservices";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import { isObjectIdOrHexString } from "mongoose";

import { settings } from "src/config";

import { ClientConnectedDto } from "./dto/client-connected.dto";
import { GearStateDto } from "./dto/gear-state.dto";
import { GearStatsDto } from "./dto/gear-stats.dto";
import { GearService } from "./gear.service";

@ApiTags("gears")
@ApiBearerAuth()
@Controller("gears")
export class GearController {
  constructor(private readonly gearService: GearService) {}

  @MessagePattern(
    `$share/${settings.mqtt.group}/${settings.mqtt.prefix}+/device/+/state`,
  )
  subscribeGearState(@Payload() payload: any, @Ctx() context: MqttContext) {
    const topic = context.getTopic();
    const match = topic.match(/device\/(.+)\/state$/);
    return this.gearService.saveGearState(match[1], payload as GearStateDto);
  }

  @MessagePattern(
    `$share/${settings.mqtt.group}/${settings.mqtt.prefix}+/device/+/stats`,
  )
  subscribeGearStats(@Payload() payload: any, @Ctx() context: MqttContext) {
    const topic = context.getTopic();
    const match = topic.match(/device\/(.+)\/stats$/);
    return this.gearService.saveGearStats(match[1], payload as GearStatsDto);
  }

  @MessagePattern("$SYS/brokers/+/clients/+/connected")
  subscribeClientOnOffEvents(@Payload() payload: any) {
    const conn = payload as ClientConnectedDto;
    if (isObjectIdOrHexString(conn.username)) {
      return this.gearService.updateConnectState(
        conn.username,
        conn.ipaddress,
        conn.ts,
      );
    }
  }
}
