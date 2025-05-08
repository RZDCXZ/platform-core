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

export enum SmsStatus {
  OPEN = "OPEN",
  PAUSE = "PAUSE",
  CLOSED = "CLOSED",
}

export enum SmsTransporter {
  ALIYUN = "ALIYUN",
  VOLC = "VOLC",
}

@Schema({ _id: false })
export class SmsAliyunDoc {
  /**
   * accessKeyId
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  accessKeyId: string;

  /**
   * secretAccessKey
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  secretAccessKey: string;

  /**
   * 国内签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  sign: string;

  /**
   * 国际签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  intlSign: string;

  /**
   * 国内模板
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  template: string;

  /**
   * 国际模板
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  intlTemplate: string;
}
export const SmsAliyunSchema = SchemaFactory.createForClass(SmsAliyunDoc);
export class SmsAliyun extends SmsAliyunDoc {}

export enum SmsVolcEncryptType {
  AES256 = "AES256",
  RSA2048 = "RSA2048",
}

@Schema({ _id: false })
export class SmsVolcDoc {
  /**
   * smsAccount
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  smsAccount: string;

  /**
   * accessKeyId
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  accessKeyId: string;

  /**
   * secretKey
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  secretKey: string;

  /**
   * 国内签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  sign: string;

  /**
   * 国际签名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  intlSign: string;

  /**
   * 国内模板
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  template: string;

  /**
   * 国际模板
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  intlTemplate: string;

  /**
   * 加密配置名称
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  encryptName: string;

  /**
   * 加密方式
   */
  @IsNotEmpty()
  @IsEnum(SmsVolcEncryptType)
  @ApiProperty({
    enum: SmsVolcEncryptType,
    enumName: "SmsVolcEncryptType",
  })
  @Prop()
  encryptType: SmsVolcEncryptType;

  /**
   * 加密秘钥
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  encryptSecret: string;

  /**
   * 加密“盐”
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  encryptSalt: string;
}
export const SmsVolcSchema = SchemaFactory.createForClass(SmsVolcDoc);
export class SmsVolc extends SmsVolcDoc {}

@Schema({ _id: false })
export class SmsDoc {
  /**
   * 短信配置状态
   */
  @IsOptional()
  @IsEnum(SmsStatus)
  @ApiProperty({
    enum: SmsStatus,
    enumName: "SmsStatus",
  })
  @Prop({ default: SmsStatus.CLOSED })
  status?: SmsStatus;

  /**
   * 短信发送渠道
   */
  @IsOptional()
  @IsEnum(SmsTransporter)
  @ApiProperty({
    enum: SmsTransporter,
    enumName: "SmsTransporter",
  })
  @Prop()
  transporter?: SmsTransporter;

  /**
   * 阿里云短信配置
   */
  @IsOptional()
  @Type(() => SmsAliyun)
  @Prop({ type: SmsAliyunSchema })
  @ValidateNested()
  aliyun?: SmsAliyun;

  /**
   * 火山云短信配置
   */
  @IsOptional()
  @Type(() => SmsVolc)
  @Prop({ type: SmsVolcSchema })
  @ValidateNested()
  volc?: SmsVolc;
}
export const SmsSchema = SchemaFactory.createForClass(SmsDoc);
export class Sms extends SmsDoc {}
