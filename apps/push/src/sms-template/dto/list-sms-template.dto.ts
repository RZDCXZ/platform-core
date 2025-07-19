import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { IsEnum, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateSMSTemplateDto } from "./update-sms-template.dto";
import { SMSTemplateType } from "../entities/sms-template.entity";

const sortParams = getSortParams({});

export class ListSMSTemplateQuery extends IntersectionType(
  PickType(UpdateSMSTemplateDto, [
    "project",
    "provider",
    "name",
    "providerTemplateId",
    "smsSignature",
  ]),
  OmitType(QueryDto, ["_sort"]),
) {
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

  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  "_sort"?: (typeof sortParams)[number];
}
