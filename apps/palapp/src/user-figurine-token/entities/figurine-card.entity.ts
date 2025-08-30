import { FigurineCard } from "@haivivi/pal-sdk-ts-fetch";
import { Prop, Schema } from "@nestjs/mongoose";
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

import { MongoEntity } from "src/mongo";

import { PalAppFigurine } from "./figurine.entity";
@Schema()
export class PalAppFigurineCardDoc {
  /**
   * figurine ID
   */
  @IsNotEmpty()
  @IsMongoId()
  figurine: PalAppFigurine;

  /**
   * code 唯一键
   */
  @IsNotEmpty()
  @IsString()
  code: string;

  /**
   * 使用时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  useAt?: Date;
  /**
   * 使用者ID
   */
  @IsOptional()
  @IsMongoId()
  useBy?: string;

  /**
   * 生成记录ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  genRecordId?: string;

  /**
   * UFT ID
   */
  @IsOptional()
  @IsMongoId()
  uftId?: string;
}

export class PalAppFigurineCard extends IntersectionType(
  PalAppFigurineCardDoc,
  MongoEntity,
) {
  static transToInstance(figurineCard: FigurineCard) {
    if (!figurineCard) return null;
    const palappFigurineCard = new PalAppFigurineCard();
    palappFigurineCard.figurine = PalAppFigurine.transToInstance(
      figurineCard.figurine,
    );
    palappFigurineCard.code = figurineCard.code;
    palappFigurineCard.useAt = figurineCard.useAt;
    palappFigurineCard.useBy = figurineCard.useBy;
    palappFigurineCard.genRecordId = figurineCard.genRecordId;
    palappFigurineCard.uftId = figurineCard.uftId;
    palappFigurineCard.createAt = figurineCard.createAt;
    palappFigurineCard.createBy = figurineCard.createBy;
    palappFigurineCard.updateAt = figurineCard.updateAt;
    palappFigurineCard.updateBy = figurineCard.updateBy;
    palappFigurineCard.id = figurineCard.id;
    return removeUndefinedProperties(palappFigurineCard);
  }
}
