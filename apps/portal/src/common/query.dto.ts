import { Transform, Type } from "class-transformer";
import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

export class QueryDto {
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
}
