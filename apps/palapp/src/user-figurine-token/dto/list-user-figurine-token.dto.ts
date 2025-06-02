import { ApiProperty, OmitType } from "@nestjs/swagger";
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

import { PalAppUserFigurineTokenDoc } from "../entities/user-figurine-token.entity";

const sortParams = getSortParams(PalAppUserFigurineTokenDoc);

export class PalAppListUserFigurineTokenQuery extends OmitType(QueryDto, [
  "_sort",
]) {
  /**
   * 小塑像资源 ID
   */
  @IsOptional()
  @IsMongoId()
  figurineId?: string;

  /**
   * 是否在交易状态
   */
  @IsOptional()
  @IsBooleanString()
  transferringTo_exists?: boolean;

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
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
