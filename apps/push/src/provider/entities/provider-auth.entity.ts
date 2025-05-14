import { Schema, Prop, SchemaFactory } from "@nestjs/mongoose";
import { IsString, IsOptional, IsJSON, IsArray } from "class-validator";

@Schema({ _id: false })
export class ProviderCertificateDoc {
  /**
   * 证书类型 ('apns'/'p12'/'p8'/'fcm'等)
   */
  @IsOptional()
  @IsString()
  @Prop()
  type?: string;

  /**
   * Base64编码的证书内容
   */
  @IsOptional()
  @IsString()
  @Prop()
  content?: string;

  /**
   * 证书密码(如需)
   */
  @IsOptional()
  @IsString()
  @Prop()
  password?: string;

  @IsOptional()
  @IsString()
  @Prop()
  environment?: string;
}
export const ProviderCertificateSchema = SchemaFactory.createForClass(
  ProviderCertificateDoc,
);
export class ProviderCertificate extends ProviderCertificateDoc {}

@Schema({ _id: false })
export class ProviderAuthDoc {
  /**
   * 应用密钥 (极光、友盟、阿里云等)
   */
  @IsOptional()
  @IsString()
  @Prop()
  appKey?: string;

  /**
   * 应用密钥 (大多数服务商)
   */
  @IsOptional()
  @IsString()
  @Prop()
  appSecret?: string;

  /**
   * 应用ID (华为、个推等)
   */
  @IsOptional()
  @IsString()
  @Prop()
  appId?: string;

  /**
   * 主密钥 (极光、个推等)
   */
  @IsOptional()
  @IsString()
  @Prop()
  masterSecret?: string;

  /**
   * 访问密钥ID (阿里云、腾讯云等)
   */
  @IsOptional()
  @IsString()
  @Prop()
  accessKeyId?: string;
  /**
   * 访问密钥Secret
   */
  @IsOptional()
  @IsString()
  @Prop()
  accessKeySecret?: string;

  /**
   * 服务器密钥 (FCM等)
   */
  @IsOptional()
  @IsString()
  @Prop()
  serverKey?: string;

  /**
   * 证书
   */
  @IsOptional()
  @IsArray()
  @Prop({
    type: [ProviderCertificate],
    default: [],
  })
  certificates?: ProviderCertificate[];

  /**
   * 扩展字段
   */
  @IsOptional()
  @IsJSON()
  @Prop()
  extra?: string;
}
export const ProviderAuthSchema = SchemaFactory.createForClass(ProviderAuthDoc);
export class ProviderAuth extends ProviderAuthDoc {}
