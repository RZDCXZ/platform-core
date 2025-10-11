export type AudioTrack = {
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  title: string;
  url: string;
  description?: string;
  artist?: string;
  lyrics?: string;
  genre?: string;
  coverUrl?: string;
  publishTime?: string;
  albumName?: string;
  durationMillisec?: number;
  tags?: Array<string>;
};

export type CreateAudioTrackDto = {
  title: string;
  url: string;
  description?: string;
  artist?: string;
  lyrics?: string;
  genre?: string;
  coverUrl?: string;
  publishTime?: string;
  albumName?: string;
  durationMillisec?: number;
  tags?: Array<string>;
};

export type UpdateAudioTrackDto = Partial<CreateAudioTrackDto>;

export type ListAudioTrackQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  albumName?: string;
  artist?: string;
  artist_like?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  description?: string;
  genre?: string;
  id?: Array<string>;
  tags?: Array<string>;
  title?: string;
  title_like?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
};

export type SuggestTagsQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
};
