import { Podcast, listPodcastQuery } from "@/features/podcast";

export interface ShelfItem {
  accessPolicyId: string;
  value: string;
}

export interface PodcastWithExpandInfo extends Podcast {
  shelfToScopes: ShelfItem[];
  shelfToDeviceSeries: ShelfItem[];
  shelfToCharacters: ShelfItem[];
  canShelf: boolean;
}

export interface ListPodcastsExpandQuery extends listPodcastQuery {
  searchShelfToScopes?: string[];
  searchShelfToDeviceSeries?: string[];
  searchShelfToCharacters?: string[];
}
