import { OmitType } from "@nestjs/swagger";
import { IsNotEmpty, IsMongoId, IsOptional } from "class-validator";

import { DeliveryRecordDoc } from "../entities/delivery-record.entity";

export class CreateDeliveryRecordDto extends OmitType(DeliveryRecordDoc, [
  "project",
  "message",
  "recipient",
  "provider",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  projectId!: string;

  /**
   * 消息ID
   */
  @IsNotEmpty()
  @IsMongoId()
  messageId!: string;

  /**
   * 收件人ID
   */
  @IsNotEmpty()
  @IsMongoId()
  recipientId!: string;

  /**
   * 提供商ID
   */
  @IsOptional()
  @IsMongoId()
  providerId?: string;
}
