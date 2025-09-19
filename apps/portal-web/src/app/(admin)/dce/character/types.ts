import { Character, ListCharactersQuery } from "@/features/character";

export interface ShelfItem {
  accessPolicyId: string;
  value: string;
}

export interface CharacterWithExpandInfo extends Character {
  shelfToScopes: ShelfItem[];
  shelfToDeviceSeries: ShelfItem[];
  shelfByVoices: ShelfItem[];
  shelfByChatTopics: ShelfItem[];
  canShelf: boolean;
}

export interface ListCharactersExpandQuery extends ListCharactersQuery {
  searchShelfToScopes?: string[];
  searchShelfToDeviceSeries?: string[];
  searchShelfByVoices?: string[];
  searchShelfByChatTopics?: string[];
}
