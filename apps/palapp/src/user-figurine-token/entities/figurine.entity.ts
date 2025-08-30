import { Figurine } from "@haivivi/pal-sdk-ts-fetch";
import { IntersectionType } from "@nestjs/swagger";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

import { PalAppCharacter } from "src/character";
import { MediaAssets } from "src/common/media-assets.entity";
import { MongoEntity } from "src/mongo";

export class PalAppFigurineDoc {
  /**
   * 角色
   */
  @IsNotEmpty()
  @IsMongoId()
  character: PalAppCharacter;

  /**
   * 媒体资源
   */
  @IsOptional()
  figure?: MediaAssets;

  /**
   * 封面
   */
  @IsOptional()
  cover?: MediaAssets;

  /**
   * 头像
   */
  @IsOptional()
  avatar?: MediaAssets;
}

export class PalAppFigurine extends IntersectionType(
  PalAppFigurineDoc,
  MongoEntity,
) {
  static transToInstance(figurine: Figurine) {
    if (!figurine) return null;
    const palappFigurine = new PalAppFigurine();
    palappFigurine.character = PalAppCharacter.transToInstance(
      figurine.character,
    );
    palappFigurine.figure = figurine.figure;
    palappFigurine.cover = figurine.cover;
    palappFigurine.avatar = figurine.avatar;
    palappFigurine.createAt = figurine.createAt;
    palappFigurine.createBy = figurine.createBy;
    palappFigurine.updateAt = figurine.updateAt;
    palappFigurine.updateBy = figurine.updateBy;
    palappFigurine.id = figurine.id;
    return removeUndefinedProperties(palappFigurine);
  }
}
