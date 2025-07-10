import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsEnum, IsNotEmpty } from "class-validator";

import {
  DigitalContentDraftDoc,
  DigitalContentDraftStatus,
} from "../entities/digital-content-draft.entity";

export class UpdateStatusDto extends PickType(DigitalContentDraftDoc, [
  "updateBy",
]) {
  /**
   * 状态
   */
  @IsNotEmpty()
  @IsEnum(DigitalContentDraftStatus)
  @ApiProperty({
    enum: DigitalContentDraftStatus,
    enumName: "DigitalContentDraftStatus",
  })
  status!: DigitalContentDraftStatus;
}
