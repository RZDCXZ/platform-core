import { Prop } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import {
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

export enum FeedbackType {
  APP_WISH_LIST = "APP_WISH_LIST", // 心愿单
  ABUSE_REPORT = "ABUSE_REPORT", // 不当行为报告
}

export class FeedbackBaseDoc {
  /**
   * 类型
   */
  @IsNotEmpty()
  @IsEnum(FeedbackType)
  @ApiProperty({
    enum: FeedbackType,
    enumName: "FeedbackType",
  })
  @Prop()
  type!: FeedbackType;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  @ApiProperty({ type: String, description: '用户ID', required: true })
  uid!: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, description: '用户 scope', required: false })
  userScope?: string;

  @IsNotEmpty()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, required: true })
  content!: string;
}

