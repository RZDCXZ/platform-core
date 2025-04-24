import { Transform, Type } from "class-transformer";
import {
  IsBoolean,
  IsBooleanString,
  IsDate,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

export class QueryDto {
  /**
   * ID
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
  @IsNumber()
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
   * 是否包含已删除的数据
   */
  @IsOptional()
  @IsBooleanString()
  withDeleted?: boolean;

  /**
   * 是否只包含已删除的数据
   */
  @IsOptional()
  @IsBooleanString()
  onlyDeleted?: boolean;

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

  /**
   * 删除时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deleteAt_gte"?: Date;

  /**
   * 删除时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deleteAt_gt"?: Date;

  /**
   * 删除时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deleteAt_lt"?: Date;

  /**
   * 删除时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  "deleteAt_lte"?: Date;
}
