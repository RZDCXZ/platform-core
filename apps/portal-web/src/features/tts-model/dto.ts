import type { TtsModel } from "./types";
import type { TtsModel as BaseTtsModel } from "@haivivi/pal-sdk-ts-fetch";

export function toTTSModel(ttsModel: BaseTtsModel): TtsModel {
  return {
    secrets: ttsModel.secrets,
    name: ttsModel.name,
    vendor: ttsModel.vendor,
    driver: ttsModel.driver,
    parameter: ttsModel.parameter,
    id: ttsModel.id,
    createAt: ttsModel.createAt,
    updateAt: ttsModel.updateAt,
  };
}
