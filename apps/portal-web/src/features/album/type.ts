import { MediaAssets } from "../common/media-asset";

export interface ListAlbumQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  description?: string;
  description_like?: string;
  id?: Array<string>;
  title?: string;
  title_like?: string;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
}

export interface AlbumMediaAssets {
  /**
   * 封面
   */
  cover: MediaAssets;
  /**
   * 背景
   */
  background?: MediaAssets;
}

export interface Album {
  title: string;
  description?: string;
  albumAssets?: AlbumMediaAssets;
  suitableAge?: string;
  bgColor?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface CreateAlbumDto {
  title: string;
  description?: string;
  albumAssets?: AlbumMediaAssets;
  bgColor?: string;
  suitableAge?: string;
}

export interface UpdateAlbumDto {
  title?: string;
  description?: string;
  albumAssets?: AlbumMediaAssets;
  bgColor?: string;
  suitableAge?: string;
}

