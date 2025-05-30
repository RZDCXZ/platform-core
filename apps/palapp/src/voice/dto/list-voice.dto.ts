import { IntersectionType, OmitType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { DigitalContentsQuery } from "src/common/digital-contents-query";

export class PalAppListVoiceQuery extends IntersectionType(
  OmitType(DigitalContentsQuery, ["_sort"]),
) {
  /**
   * 角色ID
   */
  @IsOptional()
  @IsMongoId()
  characterId?: string;
}
