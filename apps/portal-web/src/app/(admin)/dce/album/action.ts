"use server";

import { listAccessPolicies } from "@/features/access-policy";
import { Album, ListAlbumQuery, listAlbums } from "@/features/album";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

export const listAllAlbums = makeAction(
  async ({ limit = 10, offset = 0, ...rest }: ListAlbumQuery) => {
    // 并发请求
    // eslint-disable-next-line @typescript-eslint/no-unused-vars -- 暂时不使用apWithAlbumResourceResp
    const [allAlbums, apWithAlbumResourceResp] = await Promise.all([
      listAlbums({ ...rest, limit: 1000 }),
      listAccessPolicies({
        scopes: [],
        resourceType: "ALBUM",
        limit: 1000,
      }),
    ]);
    // 分页处理
    const filtered: Album[] = [];
    let total = 0;

    for (const album of allAlbums.result) {
      const albumData: Album = {
        ...album,
      };
      total++;
      if (filtered.length < limit && total > offset) {
        filtered.push(albumData);
      }
    }
    return {
      result: filtered,
      total,
    };
  },
  { permission: { requiredPermissions: [permissions.dce.view] } },
);
