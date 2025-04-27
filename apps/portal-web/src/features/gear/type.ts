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

export interface GetGearBySnDto {
  sn: string;
}

export interface GetProjectGearBySnData {
  body: GetGearBySnDto;
  path: {
    projectKeyOrId: string;
  };
}

export interface GetProjectGearData {
  path: {
    gearId: string;
    projectKeyOrId: string;
  };
}

export interface CountProjectGearsData {
  path: {
    projectKeyOrId: string;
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
