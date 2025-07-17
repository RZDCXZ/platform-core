import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { ApiProperty } from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";

export enum SyncRecipientStatus {
  OPEN = "OPEN",
  PAUSE = "PAUSE",
  CLOSED = "CLOSED",
}
@Schema({ _id: false })
export class SyncRecipientDoc {
  /**
   * 同步收件人配置状态
   */
  @IsOptional()
  @IsEnum(SyncRecipientStatus)
  @ApiProperty({
    enum: SyncRecipientStatus,
    enumName: "SyncRecipientStatus",
  })
  @Prop({ default: SyncRecipientStatus.CLOSED })
  status?: SyncRecipientStatus;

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
