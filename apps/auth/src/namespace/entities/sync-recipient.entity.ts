import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from "class-validator";
@Schema({ _id: false })
export class SyncRecipientDoc {
  /**
   * 同步收件人是否启用
   */
  @IsNotEmpty()
  @IsBoolean()
  @Prop({ default: false })
  enable: boolean;

  /**
   * 推送服务项目key
   */
  @IsOptional()
  @IsString()
  @Prop()
  pushProjectKey: string;
}
export const SyncRecipientSchema =
  SchemaFactory.createForClass(SyncRecipientDoc);
export class SyncRecipient extends SyncRecipientDoc {}
