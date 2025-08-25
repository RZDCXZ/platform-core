import { Voice } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType, OmitType } from "@nestjs/swagger";
import { VoiceBaseDoc } from "@repo/shared-module/voice/entities/voice.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";

import { MongoEntity } from "src/mongo";

export class PalAppVoiceDoc extends OmitType(VoiceBaseDoc, [
  "parameter",
  "originalVoice",
] as const) {}

export class PalAppVoice extends IntersectionType(PalAppVoiceDoc, MongoEntity) {
  static transToInstance(voice: Voice) {
    if (!voice) return null;
    const palappVoice = new PalAppVoice();
    palappVoice.avatar = voice.avatar;
    palappVoice.createAt = voice.createAt;
    palappVoice.createBy = voice.createBy;
    palappVoice.displayOrder = voice.displayOrder;
    palappVoice.id = voice.id;
    palappVoice.name = voice.name;
    palappVoice.showcase = voice.showcase;
    palappVoice.showcaseAudio = voice.showcaseAudio;
    palappVoice.updateAt = voice.updateAt;
    palappVoice.updateBy = voice.updateBy;
    palappVoice.voicer = voice.voicer;
    palappVoice.showcaseAudioWaveSamples = voice.showcaseAudioWaveSamples;
    palappVoice.showcaseAudioDurationMilliSec =
      voice.showcaseAudioDurationMilliSec;
    palappVoice.voicePrompts = voice.voicePrompts;
    return removeUndefinedProperties(palappVoice);
  }
}
