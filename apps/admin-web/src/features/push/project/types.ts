export type PushProjectStatus = 'ENABLED' | 'DISABLED';
export interface PushProject {
  status: PushProjectStatus;
  key: string;
  name: string;
  description?: string;
  icon?: string;
  bundleId?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  deleteAt?: Date;
  createBy?: string;
  updateBy?: string;
  deleteBy?: string;
}

export interface ListPushProjectQuery {
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lt?: string;
  createAt_lte?: string;
  id?: string[];
  name?: string;
  onlyDeleted?: boolean;
  key?: string;
  status?: Array<PushProjectStatus>;
  withDeleted?: boolean;
  limit?: number;
  offset?: number;
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
}

export interface CreatePushProjectDto {
  status?: PushProjectStatus;
  key: string;
  name: string;
  description?: string;
  icon?: string;
  bundleId?: string;
}

export interface UpdatePushProjectDto {
  status?: PushProjectStatus;
  key?: string;
  name?: string;
  description?: string;
  icon?: string;
  bundleId?: string;
}
