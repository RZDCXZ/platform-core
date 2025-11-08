export interface Asset {
  mimeType?: string;
  url?: string;
  settings?: string;
}

export interface MediaAssets {
  image?: Asset;
  mp4?: Asset;
  riv?: Asset;
  gif?: Asset;
}
