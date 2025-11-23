export interface ListTunedLlmQuery {
  id?: string[];
  name_like?: string;
  llm?: string;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
}

export interface TunedLLM {
  secrets: string;
  name: string;
  key: string;
  llm: string;
  driver: string;
  parameter: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}
