import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { ListUserFigurineTokenBaseQuery } from "@repo/shared-module/user-figurine-token/dto/list-user-figurine-token.dto";
import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { CreateUserFigurineTokenDto } from "./create-user-figurine-token.dto";
import { UserFigurineTokenDoc } from "../entities/user-figurine-token.entity";

const sortParams = getSortParams(UserFigurineTokenDoc);

export class ListUserFigurineTokenQuery extends IntersectionType(
  ListUserFigurineTokenBaseQuery,
  PartialType(CreateUserFigurineTokenDto),
  PartialType(PickType(UserFigurineTokenDoc, ["transferringTo"])),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 用来查询与某个用户有关的数据， owner 或 transferringTo
   */
  @IsOptional()
  @IsMongoId()
  relatedTo?: string;

  /**
   * 状态
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    required: false,
    description: "状态",
  })
  state?: string;

  /**
   * 开始转移时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "startTransferAt_gte"?: Date;

  /**
   * 开始转移时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "startTransferAt_gt"?: Date;

  /**
   * 开始转移时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "startTransferAt_lt"?: Date;

  /**
   * 开始转移时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "startTransferAt_lte"?: Date;

  /**
   * 昵称 模糊查询
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    required: false,
    description: "昵称 模糊查询",
  })
  nickname_like?: string;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
