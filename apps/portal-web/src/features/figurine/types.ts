import { type Character } from "@/features/character";

import { MediaAssets } from "../common/media-asset";

export interface Figurine {
  id: string;
  name?: string;
  character: Character;
  figure?: MediaAssets;
  cover?: MediaAssets;
  avatar?: MediaAssets;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
}

export interface ListFigurinesQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  characterId?: string;
  name_like?: string;
  id?: string[];
}

export interface CreateFigurineDto {
  characterId: string;
  name?: string;
  figure?: MediaAssets;
  cover?: MediaAssets;
  avatar?: MediaAssets;
}

export type UpdateFigurineDto = Partial<CreateFigurineDto>;
