import { PickType } from "@nestjs/swagger";
import { IsOptional, IsString, IsMongoId, IsArray } from "class-validator";

import { DigitalContentDraftDoc } from "../entities/digital-content-draft.entity";

export class UpdateDigitalContentDraftDto extends PickType(
  DigitalContentDraftDoc,
  [
    "updateBy",
    "title",
    "annotation",
    "audioTrackMetadata",
    "audioTrackId",
    "status",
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
}
