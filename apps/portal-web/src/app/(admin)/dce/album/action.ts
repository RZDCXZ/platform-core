"use server";

import { revalidatePath } from "next/cache";

import { listAccessPolicies } from "@/features/access-policy";
import {
  ListAlbumQuery,
  listAlbums,
  UpdateAlbumDto,
  updateAlbum,
} from "@/features/album";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

import { AlbumWithExpandInfo, ShelfItem } from "./types";

export const listAllAlbums = makeAction(
  async ({ limit = 10, offset = 0, ...rest }: ListAlbumQuery) => {
    // 并发请求
    const [allAlbums, apWithAlbumResourceResp] = await Promise.all([
      listAlbums({ ...rest, limit: 1000 }),
      listAccessPolicies({
        scopes: ["USER_SCOPE:", "DEVICE_SERIES_CODE:", "CHARACTER:"],
        resourceType: "ALBUM",
        limit: 1000,
      }),
    ]);

    // 策略分组，避免每次 filter
    const albumPolicies = apWithAlbumResourceResp.result.reduce<
      Record<
        string,
        {
          USER_SCOPE: ShelfItem[];
          DEVICE_SERIES_CODE: ShelfItem[];
          CHARACTER: ShelfItem[];
        }
      >
    >((acc, ap) => {
      const buckets = (acc[ap.resource] ??= {
        USER_SCOPE: [],
        DEVICE_SERIES_CODE: [],
        CHARACTER: [],
      });

      switch (ap.scopeLevel) {
        case "USER_SCOPE":
          buckets.USER_SCOPE.push({
            accessPolicyId: ap.id!,
            value: ap.scope,
          });
          break;
        case "DEVICE_SERIES_CODE":
          buckets.DEVICE_SERIES_CODE.push({
            accessPolicyId: ap.id!,
            value: ap.scope,
          });
          break;
        case "CHARACTER":
          buckets.CHARACTER.push({
            accessPolicyId: ap.id!,
            value: ap.scope,
          });
          break;
        default:
          break;
      }
      return acc;
    }, {});

    // 分页处理
    const filtered: AlbumWithExpandInfo[] = [];
    let total = 0;

    for (const album of allAlbums.result) {
      const policies = albumPolicies[album.id] || {
        USER_SCOPE: [],
        DEVICE_SERIES_CODE: [],
        CHARACTER: [],
      };
      const albumData: AlbumWithExpandInfo = {
        ...album,
        shelfToScopes: policies.USER_SCOPE,
        shelfToDeviceSeries: policies.DEVICE_SERIES_CODE,
        shelfToCharacters: policies.CHARACTER,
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
