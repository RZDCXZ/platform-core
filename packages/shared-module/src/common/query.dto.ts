import { ApiProperty, IntersectionType, PartialType } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

class QueryOptional {
  /**
   * 分页大小
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @ApiProperty({
    type: Number,
    description: "分页大小",
  })
  _limit?: number;

  /**
   * 分页偏移
   */
  @IsOptional()
  @Type(() => Number)
  @ApiProperty({
    type: Number,
    description: "分页偏移",
  })
  _offset?: number;

  /**
   * 排序字段
   */
  @IsOptional()
  @IsString()
  @ApiProperty({
    type: String,
    description: "排序字段",
  })
  _sort?: string;

  /**
   * 是否查询总数
   */
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value !== "false")
  _count?: boolean = true;
}

export class QueryDto extends IntersectionType(PartialType(QueryOptional)) {}
