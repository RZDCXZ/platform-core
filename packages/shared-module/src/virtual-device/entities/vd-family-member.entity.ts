import { Prop, Schema } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsDate,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator";

import { FamilyMemberRelationship } from "./enums";

/**
 * 家庭成员
 */
@Schema()
export class VdFamilyMemberDoc {
  /**
   * 手机号
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "手机号",
    required: false,
  })
  phone?: string;

  /**
   * 邮箱
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({
    type: String,
    description: "邮箱",
    required: false,
  })
  email?: string;

  /**
   * 亲子关系
   */
  @IsOptional()
  @IsEnum(FamilyMemberRelationship)
  @Prop()
  @ApiProperty({
    type: String,
    description: "亲子关系",
    required: false,
    enum: FamilyMemberRelationship,
    enumName: "FamilyMemberRelationship",
  })
  relationship?: FamilyMemberRelationship;

  /**
   * 用户ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop()
  @ApiProperty({
    type: String,
    description: "用户ID",
    required: true,
  })
  uid!: string;

  /**
   * 加入时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "加入时间",
    required: true,
  })
  joinAt!: Date;

  /**
   * 最后访问时间
   */
  @IsNotEmpty()
  @IsDate()
  @Type(() => Date)
  @Prop()
  @ApiProperty({
    type: Date,
    description: "最后访问时间",
    required: true,
  })
  lastVisitAt!: Date;
}
