import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

export enum PhoneQuickAuthStatus {
  OPEN = "OPEN",
  PAUSE = "PAUSE",
  CLOSED = "CLOSED",
}

export enum PhoneQuickAuthTransporter {
  JIGUANG = "JIGUANG",
}

@Schema({ _id: false })
export class PhoneQuickAuthJiGuangDoc {
  /**
   * appKey
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  appKey: string;

  /**
   * masterSecret
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  masterSecret: string;

  /**
   * 公钥
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  publicKey: string;

  /**
   * 私钥
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  privateKey: string;
}
export const PhoneQuickAuthJiGuangSchema = SchemaFactory.createForClass(
  PhoneQuickAuthJiGuangDoc,
);
export class PhoneQuickAuthJiGuang extends PhoneQuickAuthJiGuangDoc {}

@Schema({ _id: false })
export class PhoneQuickAuthDoc {
  /**
   * 一键登录配置状态
   */
  @IsOptional()
  @IsEnum(PhoneQuickAuthStatus)
  @ApiProperty({
    enum: PhoneQuickAuthStatus,
    enumName: "PhoneQuickAuthStatus",
  })
  @Prop({ default: PhoneQuickAuthStatus.CLOSED })
  status?: PhoneQuickAuthStatus;

  /**
   * 一键登录渠道
   */
  @IsOptional()
  @IsEnum(PhoneQuickAuthTransporter)
  @ApiProperty({
    enum: PhoneQuickAuthTransporter,
    enumName: "PhoneQuickAuthTransporter",
  })
  @Prop()
  transporter?: PhoneQuickAuthTransporter;

  /**
   * 极光一键登录配置
   */
  @IsOptional()
  @Type(() => PhoneQuickAuthJiGuang)
  @Prop({ type: PhoneQuickAuthJiGuangSchema })
  @ValidateNested()
  jiGuang?: PhoneQuickAuthJiGuang;
}
export const PhoneQuickAuthSchema =
  SchemaFactory.createForClass(PhoneQuickAuthDoc);
export class PhoneQuickAuth extends PhoneQuickAuthDoc {}
