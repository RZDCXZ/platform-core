import { ApiProperty, OmitType } from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import {
  DeviceGenRecordDoc,
  DeviceGenRecordType,
} from "../entities/device-gen-record.entity";

const sortParams = getSortParams(DeviceGenRecordDoc);
export class ListDeviceGenRecordQuery extends OmitType(QueryDto, ["_sort"]) {
  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];

  /**
   * 生产商
   */
  @IsOptional()
  @IsMongoId({ each: true })
  mfrId?: string[];

  /**
   * 系列
   */
  @IsOptional()
  @IsMongoId({ each: true })
  seriesId?: string[];

  /**
   * 销售渠道
   */
  @IsOptional()
  @IsMongoId({ each: true })
  sellerId?: string[];

  /**
   * sku
   */
  @IsOptional()
  @IsString({ each: true })
  sku?: string[];

  /**
   * 生成类型
   */
  @IsOptional()
  @IsEnum(DeviceGenRecordType)
  @ApiProperty({
    enum: DeviceGenRecordType,
    enumName: "DeviceGenRecordType",
  })
  type?: string;

  /**
   * 描述
   */
  @IsOptional()
  @IsString()
  description_like?: string;
}
