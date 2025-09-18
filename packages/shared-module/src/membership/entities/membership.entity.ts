import { Prop } from "@nestjs/mongoose";
import { ApiHideProperty, ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsInt,
  IsMongoId,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

export class MembershipBaseDoc {
  @IsNotEmpty()
  @IsInt()
  @Prop()
  @ApiHideProperty()
  expiryUnixSec!: number;

  /**
   * 用户 Id
   */
  @IsNotEmpty()
  @IsMongoId()
  @Prop({ unique: true })
  @ApiProperty({ type: String, description: "用户 Id", required: true })
  uid!: string;

  /**
   * 用户 scope
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, description: "用户 scope", required: false })
  userScope?: string;

  /**
   * pal ID
   */
  @IsOptional()
  @IsString()
  @Prop()
  @ApiProperty({ type: String, description: "pal ID", required: false })
  palId?: string;

  /**
   * gtm 标签
   */
  @IsOptional()
  @IsString({ each: true })
  @Prop()
  @ApiProperty({ type: [String], description: "gtm 标签", required: false })
  gtmLabels?: string[];

  /**
   * 积分余额
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  @Prop({ default: 0 })
  @ApiProperty({ type: Number, description: "积分余额", required: false })
  pointBalance?: number;
}
