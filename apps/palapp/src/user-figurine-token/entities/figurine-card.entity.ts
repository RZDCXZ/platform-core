import { FigurineCard } from "@haivivi/pal-sdk-ts-fetch";
import { Schema } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { FigurineCardBaseDoc } from "@repo/shared-module/figurine-card/entities/figurine-card.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import {
  IsMongoId,
  IsNotEmpty,
} from "class-validator";

import { MongoEntity } from "src/mongo";

import { PalAppFigurine } from "./figurine.entity";
@Schema()
export class PalAppFigurineCardDoc extends FigurineCardBaseDoc {
  /**
   * figurine ID
   */
  @IsNotEmpty()
  @IsMongoId()
  figurine: PalAppFigurine;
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
