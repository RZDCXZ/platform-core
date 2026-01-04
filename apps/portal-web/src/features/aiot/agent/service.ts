"use server";

import { aiot } from "src/lib/sdk";

import { toAgent } from "./dto";

import type {
  GetProjectAgentData,
  ListProjectAgentsQuery,
  Agent,
} from "./type";

export async function getProjectAgent(
  data: GetProjectAgentData,
): Promise<Agent> {
  const res = await aiot.getProjectAgent(data);
  return toAgent(res.data);
}

export async function listProjectAgents(
  searchCriteria: string,
  query: ListProjectAgentsQuery,
): Promise<{ agents: Agent[]; total?: number }> {
  const { limit, offset, sort, count, ...rest } = query;
  const res = await aiot.listProjectAgents({
    path: { projectSearchCriteria: searchCriteria },
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...rest,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    agents: res.data.map(toAgent),
    total: _total !== null ? Number(_total) : undefined,
  };
}

export async function updateProjectAgent(
  projectSearchCriteria: string,
  agentId: string,
  dto: { data?: string },
): Promise<Agent> {
  const res = await aiot.updateProjectAgent({
    path: {
      projectSearchCriteria,
      agentId,
    },
    body: dto,
  });
  return toAgent(res.data);
}
