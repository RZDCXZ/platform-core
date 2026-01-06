import { toLabel } from "@/features/label";

import type { Voice } from "./types";
import type { Voice as BaseVoice } from "@haivivi/pal-sdk-ts-fetch";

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
    ttsModelBackup: voice.ttsModelBackup,
  };
}
