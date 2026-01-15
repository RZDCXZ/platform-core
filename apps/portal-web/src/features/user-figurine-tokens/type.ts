import { Figurine } from "../figurine";
import { FigurineCard } from "../figurine-card";

export interface ListUserFigurineTokensQuery {
  count?: boolean;
  limit?: number;
  offset?: number;
  sort?:
    | "createAt"
    | "-createAt"
    | "updateAt"
    | "-updateAt"
    | "obtainAt"
    | "-obtainAt"
    | "withdrawableAfter"
    | "-withdrawableAfter"
    | "transferUnlockAt"
    | "-transferUnlockAt"
    | "startTransferAt"
    | "-startTransferAt";
  characterId?: string;
  createAt_gt?: Date;
  createAt_gte?: Date;
  createAt_lt?: Date;
  createAt_lte?: Date;
  figurineId?: string;
  id?: Array<string>;
  nickname?: string;
  nickname_like?: string;
  owner?: string;
  relatedTo?: string;
  state?: string;
  startTransferAt_gt?: Date;
  startTransferAt_gte?: Date;
  startTransferAt_lt?: Date;
  startTransferAt_lte?: Date;
  transferringTo?: string;
  transferringTo_exists?: boolean;
  transferUnlockAt_gt?: Date;
  transferUnlockAt_gte?: Date;
  transferUnlockAt_lt?: Date;
  transferUnlockAt_lte?: Date;
  updateAt_gt?: Date;
  updateAt_gte?: Date;
  updateAt_lt?: Date;
  updateAt_lte?: Date;
  withdrawableAfter_gt?: Date;
  withdrawableAfter_gte?: Date;
  withdrawableAfter_lt?: Date;
  withdrawableAfter_lte?: Date;
}

export interface UserFigurineToken {
  nickname?: string;
  state: string;
  owner: string;
  transferringTo?: string;
  withdrawableAfter?: Date;
  id: string;
  createAt?: Date;
  updateAt?: Date;
  createBy?: string;
  updateBy?: string;
  figurine: Figurine;
  figurineCard?: FigurineCard;
  obtainAt: Date;
  startTransferAt?: Date;
  transferUnlockAt: Date;
  ownerPhone?: string;
  transferringToPhone?: string;
  transferringToPalId?: string;
}

export interface UpdateUserFigurineTokenDto {
  nickname?: string;
  state?: string;
  withdrawableAfter?: Date;
  transferUnlockAt?: Date;
  startTransferAt?: Date;
}

export interface CreateUserFigurineTokenDto {
  nickname?: string;
  owner: string;
  figurineId: string;
}

export interface TransferUserFigurineTokenDto {
  palId: string;
}
