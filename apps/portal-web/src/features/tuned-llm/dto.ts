import { TunedLLM } from "./types";

import type {
  TunedLLM as BaseTunedLLM,
} from "@haivivi/pal-sdk-ts-fetch";

export function toTunedLLM(tunedLLM: BaseTunedLLM): TunedLLM {
  return {
    secrets: tunedLLM.secrets,
    name: tunedLLM.name,
    key: tunedLLM.key,
    llm: tunedLLM.llm,
    driver: tunedLLM.driver,
    parameter: tunedLLM.parameter,
    id: tunedLLM.id,
    createAt: tunedLLM.createAt,
    updateAt: tunedLLM.updateAt,
    createBy: tunedLLM.createBy,
    updateBy: tunedLLM.updateBy,
  };
}
