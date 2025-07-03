import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsDate,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

export class QueryDto {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 分页大小
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  _limit?: number;

  /**
   * 分页偏移
   */
  @IsOptional()
  @Type(() => Number)
  _offset?: number;

  /**
   * 排序字段
   */
  @IsOptional()
  @IsString()
  _sort?: string;

  /**
   * 是否查询总数
   */
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value !== "false")
  _count?: boolean = true;

  /**
   * 创建时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gte"?: Date;

  /**
   * 创建时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_gt"?: Date;

  /**
   * 创建时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lt"?: Date;

  /**
   * 更新时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "createAt_lte"?: Date;

  /**
   * 更新时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "updateAt_gte"?: Date;

  /**
   * 更新时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "updateAt_gt"?: Date;

  /**
   * 更新时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "updateAt_lt"?: Date;

  /**
   * 更新时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "updateAt_lte"?: Date;
}
