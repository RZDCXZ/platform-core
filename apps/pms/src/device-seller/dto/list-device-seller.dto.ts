import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateDeviceSellerDto } from "./update-device-seller.dto";
import { DeviceSellerDoc, LicenseType } from "../entities/device-seller.entity";

const sortParams = getSortParams(DeviceSellerDoc);

export class ListDeviceSellerQuery extends IntersectionType(
  PickType(UpdateDeviceSellerDto, ["sellerName"] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 销售渠道名称 模糊查询
   */
  @IsOptional()
  @IsString()
  sellerName_like?: string;

  /**
   * 销售渠道编号
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  sellerNo?: number;

  /**
   * 许可证类型
   */
  @IsOptional()
  @IsEnum(LicenseType, { each: true })
  licenseType?: LicenseType[];

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
