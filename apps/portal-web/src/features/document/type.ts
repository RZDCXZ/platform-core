export interface ListMarkdownContentsQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  id?: Array<string>;
  name?: string;
  name_like?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}

export interface MarkdownContent {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  name: string;
  content: string;
}

export interface CreateMarkdownContentDto {
  name: string;
  content: string;
}

export interface UpdateMarkdownContentDto {
  name?: string;
  content?: string;
}
