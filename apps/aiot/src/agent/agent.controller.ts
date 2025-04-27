import { Controller } from "@nestjs/common";
import {
  Ctx,
  MessagePattern,
  MqttContext,
  Payload,
} from "@nestjs/microservices";
import { ApiBearerAuth, ApiTags } from "@nestjs/swagger";
import dayjs from "@repo/ts-utils/dayjs";

import { settings } from "src/config";

import { AgentService } from "./agent.service";
import { AgentStateDto } from "./dto/agent-state.dto";

@ApiTags("agent")
@ApiBearerAuth()
@Controller("agents")
export class AgentController {
  constructor(private readonly agentService: AgentService) {}

  /**
   * Update agent state
   */
  @MessagePattern(
    `$share/${settings.mqtt.group}/${settings.mqtt.prefix}+/agent/+/heartbeat`,
  )
  subscribeAgentState(
    @Payload() payload: AgentStateDto,
    @Ctx() context: MqttContext,
  ) {
    const topic = context.getTopic();
    const match = topic.match(/agent\/(.+)\/heartbeat$/);
    return this.agentService.saveAgentState(match[1], {
      beatAt: dayjs().valueOf(),
      ...payload,
    });
  }
}
