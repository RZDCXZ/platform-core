import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBooleanString,
  IsDate,
  IsMongoId,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { CreateUserFigurineTokenDto } from "./create-user-figurine-token.dto";
import { UserFigurineTokenDoc } from "../entities/user-figurine-token.entity";

const sortParams = getSortParams(UserFigurineTokenDoc);

export class ListUserFigurineTokenQuery extends IntersectionType(
  PartialType(CreateUserFigurineTokenDto),
  PartialType(PickType(UserFigurineTokenDoc, ["transferringTo"])),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 是否在交易状态
   */
  @IsOptional()
  @IsBooleanString()
  transferringTo_exists?: boolean;

  /**
   * 用来查询与某个用户有关的数据， owner 或 transferringTo
   */
  @IsOptional()
  @IsMongoId()
  relatedTo?: string;

  /**
   * 角色ID
   */
  @IsOptional()
  @IsMongoId()
  characterId?: string;

  /**
   * 解除锁定时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_gte"?: Date;

  /**
   * 解除锁定时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_gt"?: Date;

  /**
   * 解除锁定时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_lt"?: Date;

  /**
   * 解除锁定时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_lte"?: Date;

  /**
   * 可撤销转移时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "withdrawableAfter_gte"?: Date;

  /**
   * 可撤销转移时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "withdrawableAfter_gt"?: Date;

  /**
   * 可撤销转移时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "withdrawableAfter_lt"?: Date;

  /**
   * 可撤销转移时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "withdrawableAfter_lte"?: Date;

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
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
