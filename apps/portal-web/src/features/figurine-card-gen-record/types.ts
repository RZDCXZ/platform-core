import { Asset } from "../common/media-asset";
import { Figurine } from "../figurine/types";

export type FigurineCardGenRecordStatus = "DOING" | "DONE" | "ERROR";

export interface FigurineCardGenRecord {
  status?: FigurineCardGenRecordStatus;
  figurine: Figurine;
  quantity: number;
  description?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  figurineAsset?: Asset | null;
}

export interface ListFigurineCardGenRecordQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  figurineId?: string;
  description_like?: string;
  characterId?: string;
}

export interface CreateFigurineCardGenRecordDto {
  figurineId: string;
  quantity: number;
  description?: string;
};
