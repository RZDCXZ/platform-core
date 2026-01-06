import type { AccessPolicy } from "@/features/access-policy";
import { ShelfStatus } from "@/features/common/shelf";
import { Label } from "@/features/label";
import type { TtsModel } from "@/features/tts-model";

export interface VoicePrompts {
  hello?: string;
}
export interface Voice {
  showcaseAudioWaveSamples?: number[];
  avatar?: string;
  name: string;
  voicer?: string;
  ttsModel?: TtsModel;
  parameter?: string;
  showcase?: string;
  showcaseAudio?: string;
  displayOrder?: number;
  originalVoice?: string;
  showcaseAudioDurationMilliSec?: number;
  labels?: Label[];
  id: string;
  createAt?: Date;
  updateAt?: Date;
  voicePrompts?: VoicePrompts;
  ttsModelBackup?: TtsModel;
}
export interface ListVoiceQuery {
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "displayOrder"
    | "-displayOrder";
  displayOrder_gt?: number;
  displayOrder_lt?: number;
  id?: string[];
  name?: string;
  name_like?: string;
  parameter_like?: string;
  showcase_like?: string;
  showcaseAudio_exists?: boolean;
  ttsModelId?: string;
  voicer?: string;
  count?: boolean;
  labelIds?: string[];
  ttsModelBackupId?: string;
  search?: string;
}
export interface CreateVoiceDto {
  showcaseAudioWaveSamples?: number[];
  ttsModelId?: string;
  avatar?: string;
  name: string;
  voicer?: string;
  parameter?: string;
  showcase?: string;
  showcaseAudio?: string;
  displayOrder?: number;
  originalVoice?: string;
  showcaseAudioDurationMilliSec?: number;
  voicePrompts?: VoicePrompts;
  labelIds?: string[];
  ttsModelBackupId?: string | null;
}

export type UpdateVoiceDto = Partial<CreateVoiceDto>;

export interface ListVoiceWithAccessPolicyQuery extends ListVoiceQuery {
  scope?: string[];
  status?: ShelfStatus; // 上下架状态
}
export interface VoiceWithAccessPolicy extends Voice {
  accessPolicy?: AccessPolicy;
}
