import { OmitType } from "@nestjs/swagger";
import { IsMongoId, IsNotEmpty, IsOptional } from "class-validator";

import { ChannelDoc } from "../entities/channel.entity";

export class CreateChannelDto extends OmitType(ChannelDoc, [
  "project",
  "providers",
  "updateBy",
  "deleteAt",
  "deleteBy",
]) {
  /**
   * 项目ID
   */
  @IsNotEmpty()
  @IsMongoId()
  projectId!: string;

  /**
   * 提供商ID数组
   */
  @IsOptional()
  @IsMongoId({ each: true })
  providerIds?: string[];
}
