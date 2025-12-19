import type { Character } from "@/features/character";
import type { Playlist } from "@/features/playlist";

import { Gender } from "../common/gender";

export interface Child {
  gender?: Gender;
  calcGender?: Gender;
  name?: string;
  calcAge?: number;
  birthday?: Date;
  relationship?: string;
}

export type FamilyMemberRelationship =
  | "MOM"
  | "DAD"
  | "GRANDMA"
  | "GRANDPA"
  | "UNCLE"
  | "AUNTIE"
  | "SISTER"
  | "BROTHER"
  | "OTHER";

export interface VdFamilyMember {
  relationship?: FamilyMemberRelationship;
  phone?: string;
  email?: string;
  uid: string;
  joinAt: Date;
  lastVisitAt: Date;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface MITheory {
  linguistic: number;
  logical: number;
  spatial: number;
  kinesthetic: number;
  musical: number;
  interpersonal: number;
  introspective: number;
  naturalistic: number;
  existential: number;
}

export interface JungTheory {
  extraThinking: number;
  introThinking: number;
  extraFeeling: number;
  introFeeling: number;
  extraSensing: number;
  introSensing: number;
  extraIntuition: number;
  introIntuition: number;
  calculationState?: string;
}

export interface Epithet {
  title?: string;
  description?: string;
  calculationState?: string;
}

export interface PresetPrompt {
  title: string;
  prompt: string;
  icon?: string;
  displayOrder?: number;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ChatSettings {
  replyLanguage?: string;
  replySpeedFactor?: number;
  automaticSearchInternet?: boolean;
  voicePlayAudio?: boolean;
  voiceSwitchCharacter?: boolean;
  voicePlayAlbum?: boolean;
  voiceSwitchChatTopic?: boolean;
  voiceControlDevice?: boolean;
  autoChangeReplyParams?: boolean;
  autoUpdateSpeakerInfo?: boolean;
  useDoubaoRealtime?: boolean;
  babblingMode?: boolean;
  customWakeUpWords?: string;
  customSleepWords?: string;
  shakeSensitivityLevel?: number;
}

export interface PrivacySettings {
  notGenerateWeeklyReport?: boolean;
  notLongTermSaveChatHistory?: boolean;
  notGenerateEpithet?: boolean;
  notCalculateScores?: boolean;
}

export interface VirtualDevice {
  gender?: Gender;
  uid: string;
  userScope?: string;
  avatar?: string;
  bindAt?: Date;
  characterId?: string;
  child?: Child;
  familyMembers?: VdFamilyMember[];
  miTheory?: MITheory;
  jungTheory?: JungTheory;
  epithet?: Epithet;
  name?: string;
  presetPrompts: PresetPrompt[];
  prompt?: string;
  story?: string;
  voiceId?: string;
  gearId?: string;
  deviceSn?: string;
  lastUsedAt?: Date;
  chatMilliSec?: number;
  chatCount?: number;
  chatTopicId?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface VirtualDeviceWithChar {
  gender?: Gender;
  character?: Character;
  uid: string;
  userScope?: string;
  avatar?: string;
  bindAt?: Date;
  characterId?: string;
  chatSettings?: ChatSettings;
  privacySettings?: PrivacySettings;
  child?: Child;
  familyMembers?: VdFamilyMember[];
  miTheory?: MITheory;
  jungTheory?: JungTheory;
  name?: string;
  presetPrompts: PresetPrompt[];
  prompt?: string;
  story?: string;
  voiceId?: string;
  gearId?: string;
  deviceSn?: string;
  lastUsedAt?: Date;
  chatMilliSec?: number;
  chatCount?: number;
  id: string;
  chatTopicId?: string;
  podId?: string;
  podcastId?: string;
  playlistId?: string;
  playlist?: Playlist;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface VirtualDeviceCountResult {
  count: number;
}

export interface GetVirtualDeviceBySnData {
  path: {
    sn: string;
  };
}

export interface CountVirtualDevicesData {
  query?: {
    characterId?: string;
    deviceSn?: string;
    "familyMembers.uid"?: string;
    gearId?: string;
    name_like?: string;
    presetPromptIds?: string[];
    uid?: string;
    userScope?: string;
  };
}

export interface ListVirtualDevicesData {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  characterId?: string;
  chatTopicId?: string;
  deviceSn?: string;
  digitalId?: string;
  "familyMembers.uid"?: string;
  gearId?: string;
  id?: Array<string>;
  name_like?: string;
  presetPromptIds?: Array<string>;
  uid?: string;
  userScope?: string;
}
