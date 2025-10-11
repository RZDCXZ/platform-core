import { type AudioTrack } from "@/features/audio-track/type";
import { type User } from "@/features/user";

/**
 * 状态
 */
export type DigitalContentDraftStatus =
  | "PENDING"
  | "ASSIGNED"
  | "REJECTED"
  | "APPROVED"
  | "STORED";
export type DigitalContentDraftSearchStatus =
  | DigitalContentDraftStatus
  | "EMTPY";
/**
 * 类型
 */
export type DigitalContentDraftType = "AUDIO_TRACK";
export interface AudioTrackMetadata {
  title?: string;
  author?: string;
  lyrics?: string;
  genre?: string;
  coverUrl?: string;
  publishTime?: string;
  albumName?: string;
  cutPrefixMillisec?: number;
  cutSuffixMillisec?: number;
  durationMillisec?: number;
}
export interface DigitalContentDraft {
  status?: DigitalContentDraftStatus;
  type: DigitalContentDraftType;
  title?: string;
  url: string;
  annotation?: string;
  assignTo?: string;
  assignToUser?: User;
  audioTrackMetadata?: AudioTrackMetadata;
  tags?: Array<string>;
  audioTrack?: AudioTrack;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListDigitalContentDraftQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  assignTo?: string;
  author?: string;
  title?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  status?: (
    | "PENDING"
    | "ASSIGNED"
    | "REJECTED"
    | "APPROVED"
    | "EMTPY"
    | "STORED"
  )[];
  type?: "AUDIO_TRACK"[];
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  withAudioTrack?: boolean;
  title_like?: string;
}

export interface CreateDigitalContentDraftDto {
  type: DigitalContentDraftType;
  title?: string;
  url: string;
  audioTrackMetadata?: AudioTrackMetadata;
}

export interface UpdateDigitalContentDraftDto {
  title?: string;
  annotation?: string;
  audioTrackMetadata?: AudioTrackMetadata;
  status?: DigitalContentDraftStatus | null;
  assignTo?: string | null;
  tags?: string[] | null;
}
