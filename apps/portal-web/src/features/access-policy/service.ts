import { settings } from "@/config/settings";
import { pal, auth, aiot, pms } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toAccessPolicy } from "./dto";
import { Gear } from "../aiot/gear";
import { Album } from "../album";
import { Character } from "../character";
import { DeviceSeries } from "../device-series";
import { Namespace } from "../namespace";
import { User } from "../user";
import { VirtualDeviceWithChar } from "../virtual-devices";

import type {
  AccessPolicy,
  AccessPolicyListResult,
  CreateAccessPolicyDto,
  ListAccessPolicyQuery,
  UpdateAccessPolicyDto,
} from "./types";

/**
 * 列出访问策略
 * @param query - 查询条件
 * @returns 访问策略列表
 */
export async function listAccessPolicies(
  query: ListAccessPolicyQuery = {},
): Promise<IResponsePaginated<AccessPolicyListResult>> {
  const {
    limit = 20,
    offset = 0,
    sort,
    count = true,
    scopePopulate = false,
    ...rest
  } = query;

  // 1. 获取访问策略列表
  const res = await pal.listAccessPolicy({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...rest,
    },
  });
  const _total = res.response.headers.get("x-total-count");

  // 2. 根据 scopePopulate 参数决定是否获取范围信息
  let users: User[] = [];
  let scopes: Namespace[] = [];
  let devices: Gear[] = [];
  let virtualDevices: VirtualDeviceWithChar[] = [];
  let deviceSeries: DeviceSeries[] = [];
  let scopeCharacters: Character[] = [];
  let scopeAlbums: Album[] = [];

  if (scopePopulate) {
    // 提取不同 scopeLevel 的 scope ID
    const userIds = Array.from(
      new Set(
        res.data
          .filter((policy) => policy.scopeLevel === "USER")
          .map((policy) => policy.scope),
      ),
    );
    const deviceIds = Array.from(
      new Set(
        res.data
          .filter((policy) => policy.scopeLevel === "DEVICE")
          .map((policy) => policy.scope),
      ),
    );
    const virtualDeviceIds = Array.from(
      new Set(
        res.data
          .filter((policy) => policy.scopeLevel === "VIRTUAL_DEVICE")
          .map((policy) => policy.scope),
      ),
    );
    const userScopeNames = Array.from(
      new Set(
        res.data
          .filter((policy) => policy.scopeLevel === "USER_SCOPE")
          .map((policy) => policy.scope),
      ),
    );
    const deviceSeriesNos = Array.from(
      new Set(
        res.data
          .filter((policy) => policy.scopeLevel === "DEVICE_SERIES_CODE")
          .map((policy) => policy.scope),
      ),
    );
    const scopeCharacterIds = Array.from(
      new Set(
        res.data
          .filter((policy) => policy.scopeLevel === "CHARACTER")
          .map((policy) => policy.scope),
      ),
    );
    const scopeAlbumIds = Array.from(
      new Set(
        res.data
          .filter((policy) => policy.scopeLevel === "ALBUM")
          .map((policy) => policy.scope),
      ),
    );
    // 批量获取各种范围信息
    if (userIds.length > 0) {
      const usersRes = await auth.listUsers({
        query: {
          id: userIds,
          _limit: userIds.length,
        },
      });
      users = usersRes.data;
    }
    if (deviceIds.length > 0) {
      const gearsRes = await aiot.listProjectGears({
        path: { projectSearchCriteria: `key:${settings.aiot.project.key}` },
        query: {
          id: deviceIds,
          _limit: deviceIds.length,
        },
      });
      devices = gearsRes.data;
    }
    if (virtualDeviceIds.length > 0) {
      const virtualDevicesRes = await pal.listVirtualDevices({
        query: {
          id: virtualDeviceIds,
          _limit: virtualDeviceIds.length,
        },
      });
      virtualDevices = virtualDevicesRes.data;
    }
    if (userScopeNames.length > 0) {
      const scopeRes = await auth.listScopes({
        query: {
          _limit: 1000,
        },
      });
      // 根据 ns 精确匹配
      scopes = scopeRes.data.filter((scope) =>
        userScopeNames.includes(scope.ns),
      );
    }

    if (deviceSeriesNos.length > 0) {
      const deviceSeriesRes = await pms.listDeviceSeries({
        query: {
          _limit: 1000,
        },
      });
      // 根据 seriesNo 精确匹配
      deviceSeries = deviceSeriesRes.data.filter((series) =>
        deviceSeriesNos.includes(series.seriesNo.toString()),
      );
    }

    if (scopeCharacterIds.length > 0) {
      const scopeCharacterRes = await pal.listCharacters({
        query: {
          id: scopeCharacterIds,
          _limit: scopeCharacterIds.length,
        },
      });
      scopeCharacters = scopeCharacterRes.data;
    }

    if (scopeAlbumIds.length > 0) {
      const scopeAlbumsRes = await pal.listAlbums({
        query: {
          id: scopeAlbumIds,
          _limit: scopeAlbumIds.length,
        },
      });
      scopeAlbums = scopeAlbumsRes.data;
    }
  }
  // 3. 填充各种范围信息到访问策略数据中
  const result = res.data.map((policy) => ({
    ...toAccessPolicy({
      ...policy,
      id: policy.id!,
    }),
    user:
      scopePopulate && policy.scopeLevel === "USER"
        ? users.find((u) => u.id === policy.scope)
        : undefined,
    userScope:
      scopePopulate && policy.scopeLevel === "USER_SCOPE"
        ? scopes.find((s) => s.ns === policy.scope)
        : undefined,
    device:
      scopePopulate && policy.scopeLevel === "DEVICE"
        ? devices.find((d) => d.id === policy.scope)
        : undefined,
    virtualDevice:
      scopePopulate && policy.scopeLevel === "VIRTUAL_DEVICE"
        ? virtualDevices.find((vd) => vd.id === policy.scope)
        : undefined,
    deviceSeries:
      scopePopulate && policy.scopeLevel === "DEVICE_SERIES_CODE"
        ? deviceSeries.find((ds) => ds.seriesNo.toString() === policy.scope)
        : undefined,
    scopeCharacter:
      scopePopulate && policy.scopeLevel === "CHARACTER"
        ? scopeCharacters.find((c) => c.id === policy.scope)
        : undefined,
    scopeAlbum:
      scopePopulate && policy.scopeLevel === "ALBUM"
        ? scopeAlbums.find((album) => album.id === policy.scope)
        : undefined,
  }));

  return {
    result,
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建访问策略
 * @param dto - 访问策略属性
 */
export async function createAccessPolicy(
  dto: CreateAccessPolicyDto,
): Promise<AccessPolicy> {
  const res = await pal.createAccessPolicy({ body: dto });
  return toAccessPolicy(res.data);
}

/**
 * 更新访问策略
 * @param id - ID
 * @param dto - 访问策略属性
 */
export async function updateAccessPolicy(
  id: string,
  dto: UpdateAccessPolicyDto,
): Promise<AccessPolicy> {
  const res = await pal.updateAccessPolicy({
    path: {
      accessPolicyId: id,
    },
    body: dto,
  });
  return toAccessPolicy(res.data);
}

/**
 * 获取访问策略详情
 * @param id - ID
 * @returns 访问策略详情
 */
export async function getAccessPolicy(
  id: string,
): Promise<AccessPolicy | undefined> {
  const res = await pal.getAccessPolicy({
    path: {
      accessPolicyId: id,
    },
  });
  return toAccessPolicy(res.data);
}

/**
 * 删除访问策略
 * @param id - ID
 */
export async function deleteAccessPolicy(
  accessPolicyId: string,
): Promise<void> {
  const res = await pal.deleteAccessPolicy({
    path: {
      accessPolicyId,
    },
  });
  return res.data;
}

/**
 * 同步访问策略
 * @param id - ID
 */
export async function syncAccessPolicy(id: string): Promise<void> {
  const res = await pal.syncAccessPolicy({
    path: {
      accessPolicyId: id,
    },
  });
  return res.data;
}

export async function chatTopicSwitchTunedLlm(id: string): Promise<void> {
  const res = await pal.chatTopicSwitchTunedLlm({
    path: {
      chatTopicId: id,
    },
  });
  return res.data;
}
