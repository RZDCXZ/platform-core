import { toLabel } from "@/features/label";

import type { TtsModel, Voice } from "./types";
import type {
  TtsModel as BaseTtsModel,
  Voice as BaseVoice,
} from "@haivivi/pal-sdk-ts-fetch";

export function toVoice(voice: BaseVoice): Voice {
  return {
    showcaseAudioWaveSamples: voice.showcaseAudioWaveSamples,
    avatar: voice.avatar,
    name: voice.name,
    voicer: voice.voicer,
    ttsModel: voice.ttsModel,
    parameter: voice.parameter,
    showcase: voice.showcase,
    showcaseAudio: voice.showcaseAudio,
    displayOrder: voice.displayOrder,
    originalVoice: voice.originalVoice,
    showcaseAudioDurationMilliSec: voice.showcaseAudioDurationMilliSec,
    labels: voice.labels?.map(toLabel),
    id: voice.id,
    createAt: voice.createAt,
    updateAt: voice.updateAt,
    voicePrompts: voice.voicePrompts,
    ttsModelIdBackup: voice.ttsModelIdBackup,
  };
}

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
    createBy: ttsModel.createBy,
    updateBy: ttsModel.updateBy,
  };
}
