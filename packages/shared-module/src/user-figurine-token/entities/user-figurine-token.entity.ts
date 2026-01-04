import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { MongoBaseDoc } from "../../common/mongo/mongo.entity";
import { IsValidUftStateString } from "../../common/validate";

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

export class UserFigurineTokenBaseDoc extends MongoBaseDoc {
  /**
   * 昵称
   */
  @ApiProperty({
    type: String,
    description: "昵称",
    required: false,
  })
  @IsOptional()
  @IsString()
  @Prop()
  nickname?: string;

  /**
   * 状态
   */
  @ApiProperty({
    type: String,
    description: "状态",
    required: true,
  })
  @IsNotEmpty()
  @IsString()
  @IsValidUftStateString()
  @Prop({ default: UftState.PENDING })
  state!: string;

  /**
   * 拥有者userId
   */
  @ApiProperty({
    type: String,
    description: "拥有者userId",
    required: true,
  })
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  owner!: string;

  /**
   * 转移目标用户 userId
   */
  @ApiProperty({
    type: String,
    description: "转移目标用户 userId",
    required: false,
  })
  @IsOptional()
  @IsMongoId()
  @Prop()
  transferringTo?: string;

  /**
   * 在此时间后，拥有者可以取消转移
   */
  @ApiProperty({
    type: Date,
    description: "在此时间后，拥有者可以取消转移",
    required: false,
  })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @Prop()
  withdrawableAfter?: Date;
}
