import { ApiProperty, IntersectionType, PickType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsNotEmpty } from "class-validator";

import { QueryDto } from "src/common";

export class SuggestTagsDto extends IntersectionType(
  PickType(QueryDto, ["_limit", "_offset", "_count"] as const),
) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  @Expose({ name: "projectId" })
  @ApiProperty({
    name: "projectId",
    description: "项目ID",
    required: true,
  })
  project!: string;
}
