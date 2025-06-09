import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateRecipientDto } from "./update-recipient.dto";

const sortParams = getSortParams({});

export class ListRecipientQuery extends IntersectionType(
  PickType(UpdateRecipientDto, ["projectId", "email", "phone", "userId"]),
  OmitType(QueryDto, ["_sort"]),
) {
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
