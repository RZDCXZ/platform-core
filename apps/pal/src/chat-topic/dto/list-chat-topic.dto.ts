import {
  ApiProperty,
  IntersectionType,
  OmitType,
  PickType,
} from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsDate, IsMongoId, IsOptional, IsString } from "class-validator";

import { QueryDto } from "src/common";
import { getSortParams } from "src/lib/sort";

import { UpdateChatTopicDto } from "./update-chat-topic.dto";
import { ChatTopicDoc } from "../entities/chat-topic.entity";

const sortParams = getSortParams(ChatTopicDoc);
export class ListChatTopicQuery extends IntersectionType(
  PickType(UpdateChatTopicDto, [
    "tunedLLMId",
    "tunedLLMBackupId",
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
   * 标题 模糊查询
   */
  @IsOptional()
  @IsString()
  title_like?: string;

  /**
   * 副标题 模糊查询
   */
  @IsOptional()
  @IsString()
  subtitle_like?: string;

  /**
   * 聊天主题简介 模糊查询
   */
  @IsOptional()
  @IsString()
  description_like?: string;

  /**
   * 搜索 (在title和tunedLLM.name中OR搜索)
   */
  @IsOptional()
  @IsString()
  search?: string;

  /**
   * 创建时间大于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_gt?: Date;

  /**
   * 创建时间小于该时间
   */
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  createAt_lt?: Date;

  /**
   * 排序参数
   */
  @IsOptional()
  @IsString()
  @ApiProperty({ enum: sortParams })
  _sort?: (typeof sortParams)[number];
}
