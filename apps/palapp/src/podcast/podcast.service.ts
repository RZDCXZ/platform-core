import {
  getPodcast,
  listAccessPolicy,
  ListAccessPolicyData,
} from "@haivivi/pal-sdk-ts-fetch";
import { Injectable } from "@nestjs/common";

import { PalAppListPodcastQuery } from "./dto/list-podcast.dto";
import { PalAppPodcast } from "./entities/podcast.entity";

export type ListPodcastResult = {
  list: PalAppPodcast[];
  count?: number;
};

@Injectable()
export class PodcastService {
  async list(
    query: PalAppListPodcastQuery,
    scope: string,
  ): Promise<ListPodcastResult> {
    const { characterId, ...rest } = query;
    const scopes = characterId
      ? [`CHARACTER:${characterId}`]
      : [`USER_SCOPE:${scope}`];
    const res = await listAccessPolicy({
      query: {
        scopes,
        resourceType: "PODCAST",
        populate: true,
        ...rest,
      },
    } as ListAccessPolicyData);
    const list = res.data.map(({ podcast }) =>
      PalAppPodcast.transToInstance(podcast),
    );
    if (query._count) {
      const count = Number(res.response.headers.get("x-total-count"));
      return {
        list,
        count,
      };
    }
    return { list };
  }

  async get(id: string): Promise<PalAppPodcast> {
    const res = await getPodcast({
      path: {
        podcastId: id,
      },
    });
    return PalAppPodcast.transToInstance(res.data);
  }
}
