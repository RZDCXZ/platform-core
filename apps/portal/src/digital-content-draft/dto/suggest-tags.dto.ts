import { IntersectionType, PickType } from "@nestjs/swagger";

import { QueryDto } from "src/common";

export class SuggestTagsDto extends IntersectionType(
  PickType(QueryDto, ["_limit", "_offset", "_count"] as const),
) {}
