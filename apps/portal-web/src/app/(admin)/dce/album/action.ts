"use server";

import { revalidatePath } from "next/cache";

import { albumErrCodes } from "@/constants";
import {
  createAccessPolicy,
  CreateAccessPolicyDto,
  deleteAccessPolicy,
  listAccessPolicies,
} from "@/features/access-policy";
import {
  ListAlbumQuery,
  listAlbums,
  UpdateAlbumDto,
  updateAlbum,
  CreateAlbumDto,
  createAlbum,
  deleteAlbum,
  addAlbumTrack,
  removeAlbumTrack,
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
      const cover = album.albumAssets?.cover;
      const hasMediaAssets =
        !!cover && !!(cover.gif || cover.image || cover.mp4 || cover.riv);
      const canShelf = !!album.title && hasMediaAssets;
      const albumData: AlbumWithExpandInfo = {
        ...album,
        shelfToScopes: policies.USER_SCOPE,
        shelfToDeviceSeries: policies.DEVICE_SERIES_CODE,
        shelfToCharacters: policies.CHARACTER,
        canShelf,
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
    customErrorCodes: albumErrCodes,
  },
);

/**
 * 创建访问策略
 * @param dto - 创建访问策略所需的参数
 * @returns Promise 返回创建的访问策略
 */
export const createAccessPolicyAction = makeAction(
  async (dto: CreateAccessPolicyDto) => {
    const created = await createAccessPolicy(dto);
    revalidatePath(routes.apps.dce.album.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
    customErrorCodes: albumErrCodes,
  },
);

/**
 * 删除访问策略
 * @param id - 访问策略 ID
 * @returns Promise 返回删除操作结果
 */
export const deleteAccessPolicyAction = makeAction(
  async (id: string) => {
    await deleteAccessPolicy(id);
    revalidatePath(routes.apps.dce.album.index.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

export const createAlbumAction = makeAction(
  async (dto: CreateAlbumDto) => {
    const created = await createAlbum(dto);
    revalidatePath(routes.apps.dce.album.index.path, "layout");
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.create],
    },
  },
);

export const deleteAlbumAction = makeAction(
  async (id: string) => {
    await deleteAlbum(id);
    revalidatePath(routes.apps.dce.album.index.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.delete],
    },
  },
);

// 添加专辑歌曲
export const addAlbumTrackAction = makeAction(
  async (albumId: string, audioTrackId: string) => {
    const result = await addAlbumTrack(albumId, audioTrackId);
    revalidatePath(routes.apps.dce.album.index.path, "layout");
    return { success: true, data: result };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);

// 删除专辑歌曲
export const removeAlbumTrackAction = makeAction(
  async (albumId: string, audioTrackId: string) => {
    await removeAlbumTrack(albumId, audioTrackId);
    revalidatePath(routes.apps.dce.album.index.path, "layout");
    return { success: true };
  },
  {
    permission: {
      requiredPermissions: [permissions.dce.edit],
    },
  },
);
