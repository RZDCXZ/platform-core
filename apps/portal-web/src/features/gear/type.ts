export interface Gear {
  createBy?: string;
  updateBy?: string;
  projectId: string;
  eid: string;
  sn: string;
  bindTo?: string;
  data?: string;
  firstSeenIp?: string;
  firstSeenAt?: Date;
  lastSeenIp?: string;
  lastSeenAt?: Date;
  userScope?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface GetProjectGearData {
  path: {
    gearSearchCriteria: string;
    projectSearchCriteria: string;
  };
}

export interface CountProjectGearsData {
  path: {
    projectSearchCriteria: string;
  };
  query?: {
    bindTo?: string;
    createAt_gt?: Date;
    createAt_gte?: Date;
    createAt_lt?: Date;
    createAt_lte?: Date;
    eid?: string[];
    firstSeenAt_gt?: Date;
    firstSeenAt_gte?: Date;
    firstSeenAt_lt?: Date;
    firstSeenAt_lte?: Date;
    id?: string[];
    sn?: string[];
    updateAt_gt?: Date;
    updateAt_gte?: Date;
    updateAt_lt?: Date;
    updateAt_lte?: Date;
    userScope?: string;
  };
}

export type ListProjectGearsQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  bindTo?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  eid?: Array<string>;
  firstSeenAt_gt?: Date;
  firstSeenAt_gte?: Date;
  firstSeenAt_lt?: Date;
  firstSeenAt_lte?: Date;
  id?: Array<string>;
  sn?: Array<string>;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  userScope?: string;
};
