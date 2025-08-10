import { ApiProperty } from "@nestjs/swagger";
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
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  @ApiProperty({
    type: [String],
    description: "按id筛选",
    required: false,
  })
  id?: string[];

  /**
   * 分页大小
   */
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @ApiProperty({
    type: Number,
    description: "分页大小",
    required: false,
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
    required: false,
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
    required: false,
  })
  _sort?: string;

  /**
   * 是否查询总数
   */
  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => value !== "false")
  @ApiProperty({
    type: Boolean,
    description: "是否查询总数",
    required: false,
    default: true,
  })
  _count?: boolean = true;

  /**
   * 创建时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "创建时间大于等于该时间",
    required: false,
  })
  "createAt_gte"?: Date;

  /**
   * 创建时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "创建时间大于该时间",
    required: false,
  })
  "createAt_gt"?: Date;

  /**
   * 创建时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "创建时间小于该时间",
    required: false,
  })
  "createAt_lt"?: Date;

  /**
   * 创建时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "创建时间小于等于该时间",
    required: false,
  })
  "createAt_lte"?: Date;

  /**
   * 更新时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "更新时间大于等于该时间",
    required: false,
  })
  "updateAt_gte"?: Date;

  /**
   * 更新时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "更新时间大于该时间",
    required: false,
  })
  "updateAt_gt"?: Date;

  /**
   * 更新时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "更新时间小于该时间",
    required: false,
  })
  "updateAt_lt"?: Date;

  /**
   * 更新时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "更新时间小于等于该时间",
    required: false,
  })
  "updateAt_lte"?: Date;
}

export class QueryDtoWithSoftDelete extends QueryDto {
  /**
   * 是否包含已删除的数据
   */
  @IsOptional()
  @IsBooleanString()
  @ApiProperty({
    type: Boolean,
    description: "是否包含已删除的数据",
    required: false,
  })
  withDeleted?: boolean;

  /**
   * 是否只包含已删除的数据
   */
  @IsOptional()
  @IsBooleanString()
  @ApiProperty({
    type: Boolean,
    description: "是否只包含已删除的数据",
    required: false,
  })
  onlyDeleted?: boolean;

  /**
   * 删除时间大于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "删除时间大于等于该时间",
    required: false,
  })
  "deleteAt_gte"?: Date;

  /**
   * 删除时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "删除时间大于该时间",
    required: false,
  })
  "deleteAt_gt"?: Date;

  /**
   * 删除时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "删除时间小于该时间",
    required: false,
  })
  "deleteAt_lt"?: Date;

  /**
   * 删除时间小于等于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  @ApiProperty({
    type: Date,
    description: "删除时间小于等于该时间",
    required: false,
  })
  "deleteAt_lte"?: Date;
}
