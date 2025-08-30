import { UserFigurineToken } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

import { PalAppFigurineCard } from "./figurine-card.entity";
import { PalAppFigurine } from "./figurine.entity";

@SortFields(["obtainAt", "withdrawableAfter", "transferUnlockAt"])
export class PalAppUserFigurineTokenDoc {
  /**
   * 昵称
   */
  @IsOptional()
  @IsString()
  nickname?: string;

  /**
   * 状态
   */
  @IsNotEmpty()
  @IsString()
  state: string;

  /**
   * 小塑像资源
   */
  @IsNotEmpty()
  @IsMongoId()
  figurine: PalAppFigurine;

  /**
   * F卡资源ID
   */
  @IsOptional()
  @IsMongoId()
  figurineCard?: PalAppFigurineCard;

  /**
   * 拥有者userId
   */
  @IsNotEmpty()
  @IsMongoId()
  owner: string;

  /**
   * 接收时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  obtainAt?: Date;

  /**
   * 转移目标用户 userId
   */
  @IsOptional()
  @IsMongoId()
  transferringTo?: string;

  /**
   * 在此时间后，拥有者可以取消转移
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  withdrawableAfter?: Date;

  /**
   * 在此时间后，可以转移
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  transferUnlockAt?: Date;
}

export class PalAppUserFigurineToken extends IntersectionType(
  PalAppUserFigurineTokenDoc,
  MongoEntity,
) {
  static transToInstance(
    uft: UserFigurineToken,
  ): PalAppUserFigurineToken | null {
    const palAppUFT = new PalAppUserFigurineToken();
    if (!uft) return null;
    palAppUFT.figurine = PalAppFigurine.transToInstance(uft.figurine);
    palAppUFT.figurineCard = PalAppFigurineCard.transToInstance(
      uft.figurineCard,
    );
    palAppUFT.owner = uft.owner;
    palAppUFT.obtainAt = uft.obtainAt;
    palAppUFT.transferringTo = uft.transferringTo;
    palAppUFT.withdrawableAfter = uft.withdrawableAfter;
    palAppUFT.transferUnlockAt = uft.transferUnlockAt;
    palAppUFT.nickname = uft.nickname;
    palAppUFT.state = uft.state;
    palAppUFT.id = uft.id;
    palAppUFT.createAt = uft.createAt;
    palAppUFT.createBy = uft.createBy;
    palAppUFT.updateAt = uft.updateAt;
    palAppUFT.updateBy = uft.updateBy;
    return removeUndefinedProperties(palAppUFT);
  }
}
