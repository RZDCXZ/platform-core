import type { Album } from "@/features/album";

export interface ShelfItem {
  accessPolicyId: string;
  value: string;
}

export interface AlbumWithExpandInfo extends Album {
  shelfToScopes: ShelfItem[];
  shelfToDeviceSeries: ShelfItem[];
  shelfToCharacters: ShelfItem[];
  canShelf: boolean;
}

