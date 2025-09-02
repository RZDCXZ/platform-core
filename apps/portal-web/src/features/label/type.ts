export interface ListLabelQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  color?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  description_like?: string;
  id?: Array<string>;
  name?: string;
  name_like?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}

export interface Label {
  name: string;
  color: string;
  description?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface CreateLabelDto {
  name: string;
  color: string;
  description?: string;
}

export interface UpdateLabelDto {
  name?: string;
  color?: string;
  description?: string;
}
