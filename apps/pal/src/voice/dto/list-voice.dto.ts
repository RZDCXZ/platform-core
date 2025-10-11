import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  IsBooleanString,
  IsMongoId,
  IsNumber,
  IsOptional,
  IsString,
} from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateVoiceDto } from "./update-voice.dto";
import { VoiceDoc } from "../entities/voice.entity";

const sortParams = getSortParams(VoiceDoc);
export class ListVoiceQuery extends IntersectionType(
  PickType(UpdateVoiceDto, [
    "name",
    "ttsModelId",
    "ttsModelIdBackupId",
    "voicer",
    "labelIds",
  ] as const),
  OmitType(QueryDto, ["_sort"]),
) {
  /**
   * 按id筛选
   */
  @IsOptional()
  @IsMongoId({ each: true })
  id?: string[];

  /**
   * 名称 模糊查询
   */
  @IsOptional()
  @IsString()
  name_like?: string;

  /**
   * 参数 模糊查询
   */
  @IsOptional()
  @IsString()
  parameter_like?: string;

  /**
   * 演示文本 模糊查询
   */
  @IsOptional()
  @IsString()
  showcase_like?: string;

  /**
   * 模型名称 模糊查询
   */
  @IsOptional()
  @IsString()
  ttsModelName_like?: string;

  /**
   * 排序值
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder_gt?: number;

  /**
   * 排序值
   */
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  displayOrder_lt?: number;

  /**
   * showcaseAudio是否存在
   */
  @IsOptional()
  @IsBooleanString()
  showcaseAudio_exists?: boolean;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
