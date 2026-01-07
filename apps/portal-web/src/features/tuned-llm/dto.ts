import { TunedLLM } from "./types";

import type { TunedLLM as BaseTunedLLM } from "@haivivi/pal-sdk-ts-fetch";

export function toTunedLLM(tunedLLM: BaseTunedLLM): TunedLLM {
  const canApply = Boolean(
    tunedLLM.name &&
      tunedLLM.key &&
      tunedLLM.llm &&
      tunedLLM.driver &&
      tunedLLM.parameter,
  );

  return {
    secrets: tunedLLM.secrets,
    name: tunedLLM.name,
    key: tunedLLM.key,
    llm: tunedLLM.llm,
    driver: tunedLLM.driver,
    parameter: tunedLLM.parameter,
    canApply,
    id: tunedLLM.id,
    createAt: tunedLLM.createAt,
    updateAt: tunedLLM.updateAt,
    createBy: tunedLLM.createBy,
    updateBy: tunedLLM.updateBy,
  };
}
