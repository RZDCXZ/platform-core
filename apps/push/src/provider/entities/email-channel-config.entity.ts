import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsBoolean,
  IsOptional,
  ValidateNested,
  IsJSON,
} from 'class-validator';

@Schema({ _id: false })
export class EmailChannelSmtpDoc {
  /**
   * 服务器地址
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  host!: string;

  /**
   * 端口号
   */
  @IsNotEmpty()
  @IsNumber()
  @Prop()
  port!: number;

  /**
   * 是否使用安全连接
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  secure!: boolean;

  /**
   * 用户名
   */
  @IsOptional()
  @IsString()
  @Prop()
  username?: string;

  /**
   * 密码
   */
  @IsOptional()
  @IsString()
  @Prop()
  password?: string;
}
export const EmailChannelSmtpSchema =
  SchemaFactory.createForClass(EmailChannelSmtpDoc);
export class EmailChannelSmtp extends EmailChannelSmtpDoc {}

@Schema({ _id: false })
export class EmailChannelSenderDoc {
  /**
   * 发件人邮箱
   */
  @IsNotEmpty()
  @IsString()
  @Prop()
  email!: string;

  /**
   * 发件人名称
   */
  @IsOptional()
  @IsString()
  @Prop()
  name?: string;
}
export const EmailChannelSenderSchema = SchemaFactory.createForClass(
  EmailChannelSenderDoc,
);
export class EmailChannelSender extends EmailChannelSenderDoc {}

@Schema({ _id: false })
export class EmailChannelLimitsDoc {
  /**
   * 最大附件大小
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  maxAttachmentSize?: number;

  /**
   * 每日发送限制
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  dailyLimit?: number;

  /**
   * 最大收件人数
   */
  @IsOptional()
  @IsNumber()
  @Prop()
  maxRecipients?: number;
}
export const EmailChannelLimitsSchema = SchemaFactory.createForClass(
  EmailChannelLimitsDoc,
);
export class EmailChannelLimits extends EmailChannelLimitsDoc {}

@Schema({ _id: false })
export class EmailChannelConfigDoc {
  /**
   * 是否启用
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop()
  enabled!: boolean;
  /**
   * SMTP服务器配置
   */
  @IsOptional()
  @Type(() => EmailChannelSmtp)
  @Prop({ type: EmailChannelSmtpSchema })
  @ValidateNested()
  smtp?: EmailChannelSmtp;
  /**
   * 发件人配置
   */
  @IsOptional()
  @Type(() => EmailChannelSender)
  @Prop({ type: EmailChannelSenderSchema })
  @ValidateNested()
  sender?: EmailChannelSender;

  /**
   * 模板ID映射
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  templates?: string;

  /**
   * 发送限制
   */
  @IsOptional()
  @Type(() => EmailChannelLimits)
  @Prop({ type: EmailChannelLimitsSchema })
  @ValidateNested()
  limits?: EmailChannelLimits;
}
export const EmailChannelConfigSchema = SchemaFactory.createForClass(
  EmailChannelConfigDoc,
);
export class EmailChannelConfig extends EmailChannelConfigDoc {}
