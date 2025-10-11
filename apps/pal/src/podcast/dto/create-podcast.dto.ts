import { ApiProperty, PickType } from "@nestjs/swagger";
import { Expose } from "class-transformer";
import { IsMongoId, IsOptional } from "class-validator";

import { PodcastDoc } from "../entities/podcast.entity";

export class CreatePodcastDto extends PickType(PodcastDoc, [
  "title",
  "description",
  "mediaAssets",
  "settings",
  "prompt",
  "virtualDeviceCount",
  "labels",
] as const) {
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "tunedLLMId" })
  @ApiProperty({ name: "tunedLLMId" })
  tunedLLM?: string;

  /**
   * 播客的LLM备用
   */
  @IsOptional()
  @IsMongoId()
  @Expose({ name: "tunedLLMIdBackupId" })
  @ApiProperty({ name: "tunedLLMIdBackupId" })
  tunedLLMIdBackup?: string | null;

  /**
   * labels
   */
  @IsOptional()
  @IsMongoId({ each: true })
  labelIds?: string[];
}
