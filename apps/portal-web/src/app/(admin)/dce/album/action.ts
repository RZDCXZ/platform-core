"use server";

import { revalidatePath } from "next/cache";

import { listAccessPolicies } from "@/features/access-policy";
import {
  Album,
  ListAlbumQuery,
  listAlbums,
  UpdateAlbumDto,
  updateAlbum,
} from "@/features/album";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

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

export const updateAlbumAction = makeAction(
  async (id: string, dto: UpdateAlbumDto) => {
    const updated = await updateAlbum(id, dto);
    revalidatePath(routes.apps.dce.album.index.path, "layout");
    return updated;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);
