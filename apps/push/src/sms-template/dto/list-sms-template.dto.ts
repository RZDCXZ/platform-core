import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsEnum, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { SMSTemplateType } from "../entities/sms-template.entity";

import { UpdateSMSTemplateDto } from "./update-sms-template.dto";

const sortParams = getSortParams({});

export class ListSMSTemplateQuery extends IntersectionType(
  PickType(UpdateSMSTemplateDto, [
    "description",
    "projectId",
    "providerId",
    "providerTemplateId",
  ]),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 类型
   */
  @IsOptional()
  @IsEnum(SMSTemplateType, { each: true })
  @ApiProperty({
    enum: SMSTemplateType,
    enumName: "SMSTemplateType",
    isArray: true,
  })
  type?: SMSTemplateType[];

  /**
   * 模板名称 模糊查询
   */
  @IsOptional()
  @IsString()
  "name_like"?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
