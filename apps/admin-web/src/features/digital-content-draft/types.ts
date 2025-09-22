/**
 * 状态
 */
export type DigitalContentDraftStatus = 'PENDING' | 'ASSIGNED' | 'REJECTED' | 'APPROVED' | 'STORED';
/**
 * 类型
 */
export type DigitalContentDraftType = 'AUDIO_TRACK';
export type AudioTrackMetadata = {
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
};
export interface DigitalContentDraft {
  status?: DigitalContentDraftStatus;
  type: DigitalContentDraftType;
  title?: string;
  url: string;
  annotation?: string;
  assignTo?: string;
  audioTrackMetadata?: AudioTrackMetadata;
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
  sort?: 'createAt' | '-createAt' | 'updateAt' | '-updateAt';
  assignTo?: string;
  author?: string;
  createAt_gt?: string;
  createAt_gte?: string;
  createAt_lt?: string;
  createAt_lte?: string;
  status?: Array<'PENDING' | 'ASSIGNED' | 'REJECTED' | 'APPROVED' | 'EMTPY'>;
  type?: Array<'AUDIO_TRACK'>;
  updateAt_gt?: string;
  updateAt_gte?: string;
  updateAt_lt?: string;
  updateAt_lte?: string;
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
}

export interface AssignToDigitalContentDraftDto {
  assignTo: string;
}
