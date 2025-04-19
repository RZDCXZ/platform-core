import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateDeliveryRecordDto } from "./update-delivery-record.dto";

const sortParams = getSortParams({});

export class ListDeliveryRecordQuery extends IntersectionType(
  PickType(UpdateDeliveryRecordDto, [
    "projectId",
    "messageId",
    "userId",
    "channel",
    "language",
    "providerId",
    "status",
    "deviceId",
    "platform",
    "retryCount",
    "sendAt",
    "deliveredAt",
    "readAt",
    "retryAt",
  ]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
