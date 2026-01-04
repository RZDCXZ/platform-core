export interface Agent {
  projectId: string;
  gearId?: string;
  data?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface GetProjectAgentData {
  path: {
    agentId: string;
    projectSearchCriteria: string;
  };
}

export type ListProjectAgentsQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  gearId?: string;
  id?: Array<string>;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
};
