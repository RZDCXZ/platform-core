import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IntersectionType } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";
import { Document, SchemaTypes } from "mongoose";
import autopopulate from "mongoose-autopopulate";

import { IsValidUftStateString } from "@repo/shared-module/common/validate";
import { FigurineCard } from "src/figurine-card/entities/figurine-card.entity";
import { Figurine } from "src/figurine/entities/figurine.entity";
import { helper } from "src/lib/mongoose-helper";
import { SortFields } from "src/lib/sort";
import { MongoBaseDoc, MongoEntity } from "src/mongo";

export enum UftState {
  /**
   * 通用
   */
  IDLE = "0.0.0",
  /**
   * 通用
   */
  PENDING = "0.0.10",
  /**
   * 转移中
   */
  TRANSFERRING = "0.0.20",
  /**
   * 开始转移
   */
  START_TRANSFERRING = "0.0.21",
}

@Schema()
@SortFields([
  "obtainAt",
  "withdrawableAfter",
  "transferUnlockAt",
  "startTransferAt",
])
export class UserFigurineTokenDoc extends MongoBaseDoc {
  /**
   * 昵称
   */
  @IsOptional()
  @IsString()
  @Prop()
  nickname?: string;

  /**
   * 状态
   */
  @IsNotEmpty()
  @IsString()
  @IsValidUftStateString()
  @Prop({ default: UftState.PENDING })
  state: string;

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
   * 拥有者userId
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  owner: string;

  /**
   * 接收时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  obtainAt: Date;

  /**
   * 转移目标用户 userId
   */
  @IsOptional()
  @IsMongoId()
  @Prop()
  transferringTo?: string;

  /**
   * 开始转移时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  startTransferAt?: Date;

  /**
   * 在此时间后，拥有者可以取消转移
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  withdrawableAfter?: Date;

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
