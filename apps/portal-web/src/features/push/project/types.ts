export type ProjectStatus = "ENABLED" | "DISABLED";
export interface PushProject {
  status: ProjectStatus;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteAt?: Date;
  deleteBy?: string;
  key: string;
  name: string;
  description?: string;
  icon?: string;
  bundleId?: string;
}

export interface ListPushProjectQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  deleteAt_gt?: Date;
  deleteAt_gte?: Date;
  deleteAt_lt?: Date;
  deleteAt_lte?: Date;
  id?: Array<string>;
  key?: string;
  name?: string;
  onlyDeleted?: boolean;
  status?: Array<ProjectStatus>;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  withDeleted?: boolean;
}
