export interface TtsModel {
  secrets: string;
  name: string;
  vendor: string;
  driver: string;
  parameter: string;
  /**
   * 是否可被声音资源引用
   */
  canApply?: boolean;
  id: string;
  createAt?: Date;
  updateAt?: Date;
}

export interface ListTTSModelsQuery {
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  id?: string[];
  name_like?: string;
  vendor?: string;
}

export interface CreateTtsModelDto {
  name: string;
  vendor: string;
  driver: string;
  parameter: string;
  secrets: string;
}

export interface UpdateTtsModelDto {
  name?: string;
  vendor?: string;
  driver?: string;
  parameter?: string;
  secrets?: string;
}
