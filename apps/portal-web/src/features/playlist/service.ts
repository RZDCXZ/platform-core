"use server";

import { pal } from "@/lib/sdk";

import { toPlaylist } from "./dto";

import type { Playlist } from "./type";

export async function getPlaylist(playlistId: string): Promise<Playlist> {
  const res = await pal.getPlaylist({ path: { playlistId } });
  return toPlaylist(res.data);
}
