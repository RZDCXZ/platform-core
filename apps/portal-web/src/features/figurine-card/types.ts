import { Asset } from "../common/media-asset";
import { Figurine } from "../figurine/types";

export type FigurineCard = {
  figurine: Figurine;
  code: string;
  useAt?: Date;
  useBy?: string;
  genRecordId?: string;
  uftId?: string;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  figurineAsset?: Asset | null;
  characterAvatarAsset?: Asset | null;
};

export type ListFigurinesCardQuery = {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?: "createAt" | "-createAt" | "updateAt" | "-updateAt";
  characterId?: string;
  code?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  figurineId?: string;
  genRecordId?: string;
  id?: Array<string>;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  useAt_gt?: Date;
  useAt_gte?: Date;
  useAt_lt?: Date;
  useAt_lte?: Date;
  useBy?: string;
  useBy_exists?: boolean;
};
export interface GetFigurineCardData {
  path: {
    searchCriteria: string;
  };
}

export type RedeemFigurineCardDto = {
  uId: string;
};

export type RedeemFigurineCardData = {
  body: RedeemFigurineCardDto;
  path: {
    searchCriteria: string;
  };
};

export interface CreateFigurineCardDto {
  figurineId: string;
  code: string;
}
