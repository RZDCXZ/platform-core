import { Podcast } from "@/features/podcast";

export interface ShelfItem {
  accessPolicyId: string;
  value: string;
}

export interface PodcastWithExpandInfo extends Podcast {
  shelfToScopes: ShelfItem[];
  shelfToDeviceSeries: ShelfItem[];
  shelfToCharacters: ShelfItem[];
}
