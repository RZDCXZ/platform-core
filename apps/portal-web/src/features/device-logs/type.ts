import type { User } from "@/features/user/types";

import type {
  DeviceLog as DeviceLogBase,
  VirtualDevice,
} from "@haivivi/pal-sdk-ts-fetch";

// Virtual Device Updated Payload
export interface DeviceLogPayloadVdUpdated {
  virtualDeviceId: string;
  updateReq: {
    characterId?: string | null;
    child?: string | null;
    presetPromptIds?: string[] | null;
    voiceId?: string | null;
    prompt?: string | null;
    avatar?: string | null;
    name?: string | null;
    gender?: string | null;
    story?: string | null;
  };
  virtualDevice: VirtualDevice;
  beforeUpdatedVirtualDevice: VirtualDevice;
}

// Virtual Device Binding Changed Payload
export interface DeviceLogPayloadVdBindingChanged {
  virtualDeviceId: string;
  prevGearId?: string;
  afterGearId?: string;
}

// AIoT Input Message Payload
export interface DeviceLogPayloadAiotInputMessage {
  messageId: string;
  text: string;
  audioUrl?: string;
  emotion: string;
  deviceVersion: string;
  agentVersion: string;
  gearId: string;
  virtualDeviceId: string;
  durationMilliSec?: number;
}

// AIoT Output Command Payload
export interface DeviceLogPayloadAiotOutputCommand {
  gearId: string;
  virtualDeviceId: string;
  text: string;
  responseToMessageId?: string;
  agentVersion: string;
}

// AIoT Output Message Payload
export interface DeviceLogPayloadAiotOutputMessage {
  messageId: string;
  text?: string;
  audioUrl?: string;
  emotion: string;
  responseToMessageId?: string;
  agentVersion: string;
  gearId: string;
  virtualDeviceId: string;
  virtualDeviceSnapshot: VirtualDevice;
  durationMilliSec?: number;
}

// UFT Ownership Changed Payload
export interface DeviceLogPayloadUftChanged {
  type: string;
  owner: string;
  ownerPalId?: string;
  recipient?: string;
  recipientPalId?: string;
}

// VD Change Chat Type Payload
export interface DeviceLogPayloadVdChangeChatMode {
  virtualDeviceId: string;
  changeChatTypeReq?: {
    chatMode: string;
    id: string;
  };
  changeChatModeReq?: {
    chatMode: string;
    id: string;
  };
}

// Union type for all possible payloads
export type DeviceLogPayload =
  | DeviceLogPayloadVdUpdated
  | DeviceLogPayloadVdBindingChanged
  | DeviceLogPayloadAiotInputMessage
  | DeviceLogPayloadAiotOutputCommand
  | DeviceLogPayloadAiotOutputMessage
  | DeviceLogPayloadUftChanged
  | DeviceLogPayloadVdChangeChatMode;

export interface DeviceLog extends DeviceLogBase {
  contentTranslated?: string;
  users?: User[];
}

export type { DeviceLogSource, DeviceLogType } from "@haivivi/pal-sdk-ts-fetch";
