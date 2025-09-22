import { Podcast as BasePodcast } from "@haivivi/pal-sdk-ts-fetch";

import { toLabel } from "@/features/label";

import type { Podcast } from "./type";

export function toPodcast(podcast: BasePodcast): Podcast {
  return {
    title: podcast.title,
    description: podcast.description,
    mediaAssets: podcast.mediaAssets,
    settings: podcast.settings,
    prompt: podcast.prompt,
    virtualDeviceCount: podcast.virtualDeviceCount,
    labels: podcast.labels?.map(toLabel),
    id: podcast.id,
    createAt: podcast.createAt,
    updateAt: podcast.updateAt,
    createBy: podcast.createBy,
    updateBy: podcast.updateBy,
    tunedLLM: podcast.tunedLLM,
    tunedLLMIdBackup: podcast.tunedLLMIdBackup,
  };
}
