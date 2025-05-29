import {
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
} from "class-validator";

import { QueryDto } from "src/common";

import { CreateUserFigurineTokenDto } from "./create-user-figurine-token.dto";
import { UserFigurineTokenDoc } from "../entities/user-figurine-token.entity";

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
   * 解除锁定时间大于大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_gte"?: Date;

  /**
   * 解除锁定时间大于大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "transferUnlockAt_gt"?: Date;

  /**
   * 解除锁定时间大于小于该时间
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
}
