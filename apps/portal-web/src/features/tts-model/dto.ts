import type { TtsModel } from "./types";
import type { TtsModel as BaseTtsModel } from "@haivivi/pal-sdk-ts-fetch";

export function toTTSModel(ttsModel: BaseTtsModel): TtsModel {
  const canApply = Boolean(
    ttsModel.name && ttsModel.vendor && ttsModel.driver && ttsModel.parameter,
  );

  return {
    secrets: ttsModel.secrets,
    name: ttsModel.name,
    vendor: ttsModel.vendor,
    driver: ttsModel.driver,
    parameter: ttsModel.parameter,
    canApply,
    id: ttsModel.id,
    createAt: ttsModel.createAt,
    updateAt: ttsModel.updateAt,
  };
}
