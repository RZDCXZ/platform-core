import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PartialType,
  PickType,
} from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsDate, IsMongoId, IsOptional, IsString } from 'class-validator';

import { QueryDto } from 'src/common';
import { getSortParams } from 'src/lib/sort';

import { ReportDoc } from '../entities/report.entity';

import { CreateReportDto } from './create-report.dto';

const sortParams = getSortParams(ReportDoc);

export class ListReportQuery extends IntersectionType(
  PartialType(
    PickType(CreateReportDto, ['virtualDeviceId', 'status'] as const),
  ),
  OmitType(QueryDto, ['_sort']),
  PickType(ReportDoc, ['userScope', 'uid', 'startAt', 'endAt'] as const),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 标题 精确查询
   */
  @IsOptional()
  @IsString()
  title?: string;

  /**
   * 标题 模糊查询
   */
  @IsOptional()
  @IsString()
  title_like?: string;

  /**
   * 副标题 精确查询
   */
  @IsOptional()
  @IsString()
  subtitle?: string;

  /**
   * 副标题 模糊查询
   */
  @IsOptional()
  @IsString()
  subtitle_like?: string;

  /**
   * 开始时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt_gte?: Date;

  /**
   * 开始时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt_gt?: Date;

  /**
   * 开始时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt_lt?: Date;

  /**
   * 开始时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  startAt_lte?: Date;

  /**
   * 结束时间大于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt_gte?: Date;

  /**
   * 结束时间大于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt_gt?: Date;

  /**
   * 结束时间小于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt_lt?: Date;

  /**
   * 结束时间小于等于
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  endAt_lte?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
