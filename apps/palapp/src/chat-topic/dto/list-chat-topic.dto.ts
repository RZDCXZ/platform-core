import { PartialType } from "@nestjs/swagger";
import { IsMongoId, IsOptional } from "class-validator";

import { DigitalContentsQuery } from "src/common/digital-contents-query";

export class PalAppListChatTopicQuery extends PartialType(
  DigitalContentsQuery,
) {
  /**
   * 角色ID
   */
  @IsOptional()
  @IsMongoId()
  characterId?: string;
}
