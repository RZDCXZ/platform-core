import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsOptional, IsString, IsMongoId, IsArray, IsEnum } from "class-validator";

import { DigitalContentDraftDoc, DigitalContentDraftStatus } from "../entities/digital-content-draft.entity";

export class UpdateDigitalContentDraftDto extends PickType(
  DigitalContentDraftDoc,
  [
    "updateBy",
    "title",
    "annotation",
    "audioTrackMetadata",
    "audioTrackId",
  ],
) {
  /**
   * 被分配人 ID
   */
  @IsOptional()
  @IsMongoId()
  assignTo?: string | null;

  /**
   * 标签
   */
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[] | null;

  /**
   * 状态
   */
  @IsOptional()
  @ApiProperty({
    enum: DigitalContentDraftStatus,
    enumName: "DigitalContentDraftStatus",
    required: false,
    nullable: true,
  })
  @IsEnum(DigitalContentDraftStatus)
  status?: DigitalContentDraftStatus | null;
}
