import { Podcast } from "@haivivi/pal-sdk-ts-fetch";
import { ApiProperty, IntersectionType } from "@nestjs/swagger";
import { PodcastBaseDoc } from "@repo/shared-module/podcast/entities/podcast.entity";
import { TunedLLMBaseDoc } from "@repo/shared-module/tuned-llm/entities/tuned-llm.entity";
import { removeUndefinedProperties } from "@repo/ts-utils/typescript";
import { Type } from "class-transformer";
import { IsOptional } from "class-validator";

import { MongoEntity } from "src/mongo";

class TunedLLM extends TunedLLMBaseDoc {}

export class PalAppPodcastDoc extends PodcastBaseDoc {
  /**
   * 使用的大模型
   */
  @IsOptional()
  @Type(() => TunedLLM)
  @ApiProperty({ type: TunedLLM, description: "使用的大模型" })
  tunedLLM?: TunedLLM;
}

export class PalAppPodcast extends IntersectionType(
  PalAppPodcastDoc,
  MongoEntity,
) {
  static transToInstance(podcast: Podcast) {
    if (!podcast) return null;
    const palappPodcast = new PalAppPodcast();
    palappPodcast.title = podcast.title;
    palappPodcast.description = podcast.description;
    palappPodcast.mediaAssets = podcast.mediaAssets;
    palappPodcast.settings = podcast.settings;
    palappPodcast.prompt = podcast.prompt;
    palappPodcast.virtualDeviceCount = podcast.virtualDeviceCount;
    palappPodcast.tunedLLM = podcast.tunedLLM;
    palappPodcast.id = podcast.id;
    palappPodcast.createAt = podcast.createAt;
    palappPodcast.createBy = podcast.createBy;
    palappPodcast.updateAt = podcast.updateAt;
    palappPodcast.updateBy = podcast.updateBy;
    return removeUndefinedProperties(palappPodcast);
  }
}
