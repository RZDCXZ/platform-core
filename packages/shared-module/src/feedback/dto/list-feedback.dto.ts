import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

import { UpdateFeedbackDto } from "./update-feedback.dto";
import { QueryDto } from "../../common/query.dto";
import { getSortParams } from "../../common/sort/sortable";
import { FeedbackBaseDoc } from "../entities/feedback.entity";

const sortParams = getSortParams(FeedbackBaseDoc);

export class ListFeedbackQuery extends IntersectionType(
  PickType(UpdateFeedbackDto, ["uid", "type"] as const),
  OmitType(QueryDto, ["_sort"]),
  PickType(FeedbackBaseDoc, ["userScope"] as const),
) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams, required: false })
  _sort?: (typeof sortParams)[number];
}
