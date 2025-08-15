import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from "class-validator";

import { Gender } from "../../common/entities/enums";

/**
 * 儿童
 */
@Schema({ _id: false })
export class ChildDoc {
  /**
   * 姓名
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "姓名",
    required: false,
  })
  name?: string;

  /**
   * 推断年龄
   */
  @IsOptional()
  @IsInt()
  @Min(0)
  @Type(() => Number)
  @Prop()
  @ApiProperty({
    type: Number,
    description: "推断年龄",
    required: false,
    minimum: 0,
  })
  calcAge?: number;

  /**
   * 生日
   */
  @IsOptional()
  @Type(() => Date)
  @IsDate()
  @Prop()
  @ApiProperty({
    type: Date,
    description: "生日",
    required: false,
  })
  birthday?: Date;

  /**
   * 性别
   */
  @IsOptional()
  @IsEnum(Gender)
  @Prop()
  @ApiProperty({
    type: String,
    description: "性别",
    required: false,
    enum: Gender,
    enumName: "Gender",
  })
  gender?: Gender;

  /**
   * 推断性别
   */
  @IsOptional()
  @IsEnum(Gender)
  @Prop()
  @ApiProperty({
    type: String,
    description: "推断性别",
    required: false,
    enum: Gender,
    enumName: "Gender",
  })
  calcGender?: Gender;

  /**
   * 亲子关系
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "亲子关系",
    required: false,
  })
  relationship?: string;

  /**
   * 头像地址
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "头像地址",
    required: false,
  })
  avatarUrl?: string;
}
