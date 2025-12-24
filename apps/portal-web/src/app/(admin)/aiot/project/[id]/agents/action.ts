"use server";

import { revalidatePath } from "next/cache";

import {
  getProjectAgent,
  listProjectAgents,
  updateProjectAgent,
  type ListProjectAgentsQuery,
} from "@/features/aiot/agent";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

// 获取 agents 列表
export const listAgentsAction = makeAction(
  async (projectId: string, query: ListProjectAgentsQuery) => {
    return await listProjectAgents(projectId, { ...query });
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.view],
    },
  },
);

// 更新 agent
export const updateAgentAction = makeAction(
  async (projectId: string, agentId: string, data: { data?: string }) => {
    const updated = await updateProjectAgent(projectId, agentId, data);
    revalidatePath(routes.apps.aiot.project.agents.path(projectId), "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.edit],
    },
  },
);

// 获取 agent 详情（用于调试信息）
export const getAgentDebugInfoAction = makeAction(
  async (projectId: string, agentId: string) => {
    return await getProjectAgent({
      path: {
        projectSearchCriteria: projectId,
        agentId: agentId,
      },
    });
  },
  {
    permission: {
      requiredPermissions: [permissions.aiot.project.view],
    },
  },
);
