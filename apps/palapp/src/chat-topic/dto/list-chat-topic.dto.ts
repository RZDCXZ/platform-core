import { IntersectionType, OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { DigitalContentsQuery } from "src/common/digital-contents-query";

export class PalAppListChatTopicQuery extends IntersectionType(
  OmitType(DigitalContentsQuery, ["_sort"]),
) {
  /**
   * 角色ID
   */
  @IsNotEmpty()
  @IsMongoId()
  characterId: string;
}
