export interface DeviceLogPayload {
  updateReq?: {
    characterId?: string | null;
    child?: string | null;
    presetPrompts?: number[] | null;
    voiceId?: string | null;
    prompt?: string | null;
    avatar?: string | null;
    name?: string | null;
    gender?: string | null;
  };
  afterGearId?: string | null;
  prevGearId?: string | null;
  text?: string;
}

export type {
  DeviceLog,
  DeviceLogSource,
  DeviceLogType,
} from '@haivivi/pal-sdk-ts-fetch';
