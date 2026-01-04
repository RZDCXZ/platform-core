import type { Agent } from "./type";
import type { Agent as BaseAgent } from "@haivivi/aiot-sdk-ts-fetch";

export function toAgent(agent: BaseAgent): Agent {
  return {
    projectId: agent.projectId,
    gearId: agent.gearId,
    data: agent.data,
    id: agent.id,
    createAt: agent.createAt,
    updateAt: agent.updateAt,
  };
}
