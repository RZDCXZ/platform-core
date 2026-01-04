import { ListProjectAgentsRequest } from "@haivivi/aiot-sdk-ts";

import { useQuery } from "src/lib/react-api";
import { aiot } from "src/services";

export const useAgentsList = (req: ListProjectAgentsRequest) => {
  const [state, listAgents] = useQuery(aiot.listProjectAgents, req);
  return [state, listAgents] as const;
};

export const useAgent = ({ projectKey, agentId }) => {
  const [state, getAgent] = useQuery(aiot.getProjectAgent, { projectSearchCriteria: `key:${projectKey}`, agentId });
  return [state, getAgent] as const;
};

export const AgentApiErrorMap: { [key: string]: { [key: string]: string } } = {};
