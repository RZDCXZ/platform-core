import { listUsers, getUser } from "@/features/user";
import { portal } from "@/lib/sdk";
import { type IResponsePaginated } from "@/types/actions";

import { toDigitalContentDraft } from "./dto";

import type {
  DigitalContentDraft,
  DigitalContentDraftStatus,
  ListDigitalContentDraftQuery,
  UpdateDigitalContentDraftDto,
} from "./types";

export async function listDigitalContentDrafts(
  query: ListDigitalContentDraftQuery = {},
): Promise<IResponsePaginated<DigitalContentDraft>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;

  const res = await portal.listDigitalContentDraft({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });

  const _total = res.response.headers.get("x-total-count");

  // 获取符合条件的 user 列表
  const userIds = res.data.map((item) => item.assignTo).filter(Boolean);
  const users = await listUsers({
    limit: userIds.length,
    id: userIds as string[],
  });

  return {
    result: res.data.map((item) => {
      const assignToUser = users.result.find(
        (user) => user.id === item.assignTo,
      );
      return toDigitalContentDraft(item, assignToUser);
    }),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function getDigitalContentDraft(
  id: string,
): Promise<DigitalContentDraft> {
  const res = await portal.getDigitalContentDraft({
    path: { digitalContentDraftId: id },
  });

  // 如果有 assignTo，获取用户信息
  let assignToUser;
  if (res.data.assignTo) {
    assignToUser = await getUser(res.data.assignTo);
  }

  return toDigitalContentDraft(res.data, assignToUser);
}

export async function updateDigitalContentDraft(
  id: string,
  dto: UpdateDigitalContentDraftDto,
): Promise<DigitalContentDraft> {
  const res = await portal.updateDigitalContentDraft({
    path: { digitalContentDraftId: id },
    body: dto,
  });
  return toDigitalContentDraft(res.data);
}

export async function updateDigitalContentDraftStatus(
  id: string,
  status: DigitalContentDraftStatus,
): Promise<DigitalContentDraft> {
  const res = await portal.updateDigitalContentDraftStatus({
    path: { digitalContentDraftId: id },
    body: { status },
  });
  return toDigitalContentDraft(res.data);
}

export async function assignDigitalContentDraft(
  id: string,
  assignTo: string,
): Promise<DigitalContentDraft> {
  const res = await portal.assignDigitalContentDraft({
    path: { digitalContentDraftId: id },
    body: { assignTo },
  });
  return toDigitalContentDraft(res.data);
}

export async function suggestTags(): Promise<string[]> {
  const res = await portal.suggestTags({
    query: { _limit: 1000 },
  });
  return res.data ?? [];
}
