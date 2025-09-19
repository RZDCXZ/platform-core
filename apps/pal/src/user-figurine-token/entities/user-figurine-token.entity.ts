import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { UftState, UserFigurineTokenBaseDoc } from "@repo/shared-module/user-figurine-token/entities/user-figurine-token.entity";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { Figurine } from "src/figurine/entities/figurine.entity";
import { FigurineCard } from "src/figurine-card/entities/figurine-card.entity";
import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoEntity } from "src/mongo";

export { UftState };

@Schema()
@SortFields([
  "obtainAt",
  "withdrawableAfter",
  "transferUnlockAt",
  "startTransferAt",
])
export class UserFigurineTokenDoc extends UserFigurineTokenBaseDoc {
  /**
   * 小塑像资源ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: Figurine.name,
    autopopulate: true,
  })
  figurine: Figurine;

  /**
   * F卡资源ID
   */
  @IsOptional()
  @IsMongoId()
  @Prop({
    type: SchemaTypes.ObjectId,
    ref: "FigurineCard",
    autopopulate: true,
  })
  figurineCard?: FigurineCard;

  /**
   * 接收时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  obtainAt: Date;

  /**
   * 开始转移时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  startTransferAt?: Date;

  /**
   * 在此时间后，可以转移
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  transferUnlockAt: Date;
}

export const UserFigurineTokenSchema = helper(
  SchemaFactory.createForClass(UserFigurineTokenDoc),
);
export class UserFigurineToken extends IntersectionType(
  UserFigurineTokenDoc,
  MongoEntity,
) {}
export type UserFigurineTokenDocument = UserFigurineTokenDoc & Document;

UserFigurineTokenSchema.plugin(autopopulate);
