"use server";

import { pal } from "src/lib/sdk";

import { getMembershipByUser } from "@/features/memberships";
import { getUser } from "@/features/user";

import { toUserFigurineToken } from "./dto";

import type {
  CreateUserFigurineTokenDto,
  ListUserFigurineTokensQuery,
  TransferUserFigurineTokenDto,
  UpdateUserFigurineTokenDto,
  UserFigurineToken,
} from "./type";

// 查询
export async function listUserFigurineTokens(
  query: ListUserFigurineTokensQuery = {},
) {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await pal.listUserFigurineTokens({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toUserFigurineToken),
    total: _total !== null ? Number(_total) : 0,
  };
}

// 编辑
export async function updateUserFigurineToken(
  id: string,
  data: UpdateUserFigurineTokenDto,
) {
  const res = await pal.updateUserFigurineToken({
    path: { userFigurineTokenId: id },
    body: data,
  });
  return toUserFigurineToken(res.data);
}

// 新增
export async function createUserFigurineToken(
  data: CreateUserFigurineTokenDto,
) {
  const res = await pal.createUserFigurineToken({
    body: data,
  });
  return toUserFigurineToken(res.data);
}

// 删除
export async function deleteUserFigurineToken(id: string) {
  await pal.deleteUserFigurineToken({
    path: { userFigurineTokenId: id },
  });
}

// 开盒
export async function openUserFigurineToken(id: string) {
  const res = await pal.openUserFigurineToken({
    path: { userFigurineTokenId: id },
  });
  return toUserFigurineToken(res.data as UserFigurineToken);
}

// 获取详情（支持额外数据加载）
export async function getUserFigurineToken(
  id: string,
  includeUserExtra = false,
): Promise<UserFigurineToken> {
  const res = await pal.getUserFigurineToken({
    path: { userFigurineTokenId: id },
  });

  const uft = toUserFigurineToken(res.data);

  if (!includeUserExtra) {
    return uft;
  }

  const promises: Promise<void>[] = [];

  if (uft.owner) {
    promises.push(
      getUser(uft.owner)
        .then((user) => {
          uft.ownerPhone = user?.phone;
        })
        .catch(() => {}),
    );
  }

  if (uft.transferringTo) {
    promises.push(
      getUser(uft.transferringTo)
        .then((user) => {
          uft.transferringToPhone = user?.phone;
        })
        .catch(() => {}),
    );
    promises.push(
      getMembershipByUser(uft.transferringTo)
        .then((m) => {
          uft.transferringToPalId = m?.palId;
        })
        .catch(() => {}),
    );
  }

  await Promise.all(promises);

  return uft;
}

// 转移
export async function transferUserFigurineToken(
  id: string,
  data: TransferUserFigurineTokenDto,
) {
  const res = await pal.transferUserFigurineToken({
    path: { userFigurineTokenId: id },
    body: data,
  });
  return toUserFigurineToken(res.data as UserFigurineToken);
}

// 接受转移
export async function acceptUserFigurineToken(id: string) {
  const res = await pal.acceptUserFigurineToken({
    path: { userFigurineTokenId: id },
  });
  return toUserFigurineToken(res.data as UserFigurineToken);
}

// 拒绝转移
export async function rejectUserFigurineToken(id: string) {
  const res = await pal.rejectUserFigurineToken({
    path: { userFigurineTokenId: id },
  });
  return toUserFigurineToken(res.data as UserFigurineToken);
}

// 撤回转移
export async function withdrawUserFigurineToken(id: string) {
  const res = await pal.withdrawUserFigurineToken({
    path: { userFigurineTokenId: id },
  });
  return toUserFigurineToken(res.data as UserFigurineToken);
}

// 管理员转移 UFT：转移+确认收下（两步合并）
export async function transferAndAcceptUserFigurineToken(
  id: string,
  palId: string,
): Promise<UserFigurineToken> {
  // 步骤 1：发起转移
  await transferUserFigurineToken(id, { palId });

  // 步骤 2：立即接受转移
  const result = await acceptUserFigurineToken(id);

  return result;
}
