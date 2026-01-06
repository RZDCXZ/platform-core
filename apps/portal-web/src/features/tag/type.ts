export interface Tag {
  id: string;
  name: string;
  color: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListTagsQuery {
  name?: string[];
  name_like?: string;
  color?: string;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
}

export interface CreateTagDto {
  name: string;
  color: string;
}

export interface UpdateTagDto {
  name?: string;
  color?: string;
}
