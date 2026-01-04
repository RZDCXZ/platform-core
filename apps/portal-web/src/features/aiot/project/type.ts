import { User } from "@/features/user";

export type ListProjectQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  id?: Array<string>;
  key?: string;
  name_like?: string;
  relatedUserId?: string;
  shortId?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
};

export interface Project {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  name?: string;
  key: string;
  shortId: string;
  desc?: string;
  owner: User | string;
  collaborators?: string[];
  data?: string;
}

export interface CreateProjectDto {
  name?: string;
  key: string;
}

export interface UpdateProjectDto {
  name?: string;
  desc?: string;
  collaborators?: Array<(string)>;
  data?: string;
}
