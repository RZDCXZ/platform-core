import { ApiProperty, PickType } from "@nestjs/swagger";
import { IsIn, IsOptional } from "class-validator";

import { QueryDto } from "src/common";

const sortParams = ["createAt", "-createAt"] as const;

export class ListPointsQueryDto extends PickType(QueryDto, [
  "_limit",
  "createAt_lt",
  "createAt_gt",
] as const) {
  /**
   * 排序字段
   */
  @IsOptional()
  @IsIn(sortParams)
  @ApiProperty({
    enum: sortParams,
    description: "排序字段",
    required: false,
    example: "-createAt",
  })
  _sort?: (typeof sortParams)[number];
}
