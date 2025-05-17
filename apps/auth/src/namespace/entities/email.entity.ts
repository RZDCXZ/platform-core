import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateNested,
} from "class-validator";

export enum EmailStatus {
  OPEN = "OPEN",
  PAUSE = "PAUSE",
  CLOSED = "CLOSED",
}

export enum EmailTransporter {
  NODEMAILER = "NODEMAILER",
  POSTMARK = "POSTMARK",
}

@Schema({ _id: false })
export class EmailNodemailerDoc {
  /**
   * 服务器地址
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  host: string;

  /**
   * 端口号
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  port: string;

  /**
   * 是否开启加密保护
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  secure: boolean;

  /**
   * 是否开启认证保护
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  authorize: boolean;

  /**
   * 发件箱
   */
  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({
    type: String,
    format: "email",
  })
  @Prop()
  from: string;

  /**
   * 用户名
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  username: string;

  /**
   * 密码
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  password: string;

  /**
   * 内容模板
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  htmlContent: string;
}
export const EmailNodemailerSchema =
  SchemaFactory.createForClass(EmailNodemailerDoc);
export class EmailNodemailer extends EmailNodemailerDoc {}

@Schema({ _id: false })
export class EmailPostmarkDoc {
  /**
   * API Token
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  token: string;

  /**
   * 发件箱
   */
  @IsNotEmpty()
  @IsEmail()
  @ApiProperty({
    type: String,
    format: "email",
  })
  @Prop()
  from: string;

  /**
   * 内容模板
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  htmlContent: string;
}
export const EmailPostmarkSchema =
  SchemaFactory.createForClass(EmailPostmarkDoc);
export class EmailPostmark extends EmailPostmarkDoc {}

@Schema({ _id: false })
export class EmailDoc {
  /**
   * 邮箱配置状态
   */
  @IsOptional()
  @IsEnum(EmailStatus)
  @ApiProperty({
    enum: EmailStatus,
    enumName: "EmailStatus",
  })
  @Prop({ default: EmailStatus.CLOSED })
  status?: EmailStatus;

  /**
   * 邮件发送渠道
   */
  @IsOptional()
  @IsEnum(EmailTransporter)
  @ApiProperty({
    enum: EmailTransporter,
    enumName: "EmailTransporter",
  })
  @Prop()
  transporter?: EmailTransporter;

  /**
   * nodemailer配置
   */
  @IsOptional()
  @Type(() => EmailNodemailer)
  @Prop({ type: EmailNodemailerSchema })
  @ValidateNested()
  nodemailer?: EmailNodemailer;

  /**
   * postmark配置
   */
  @IsOptional()
  @Type(() => EmailPostmark)
  @Prop({ type: EmailPostmarkSchema })
  @ValidateNested()
  postmark?: EmailPostmark;
}
export const EmailSchema = SchemaFactory.createForClass(EmailDoc);
export class Email extends EmailDoc {}
