import { UserFigurineToken } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { UserFigurineTokenBaseDoc } from "@repo/shared-module/user-figurine-token/entities/user-figurine-token.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
} from "class-validator";

import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

import { PalAppFigurineCard } from "./figurine-card.entity";
import { PalAppFigurine } from "./figurine.entity";

@SortFields(["obtainAt", "withdrawableAfter", "transferUnlockAt"])
export class PalAppUserFigurineTokenDoc extends UserFigurineTokenBaseDoc {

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
   * 接收时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  obtainAt?: Date;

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
