"use server";

import { push } from "@/lib/sdk/push";
import { IResponsePaginated } from "@/types/actions";

import { toPushProject } from "./dto";
import { ListPushProjectQuery, PushProject } from "./types";

/**
 * 列出 push 项目列表
 * @param query - 查询条件
 * @returns push project 列表
 */
export async function ListPushProject(
  query: ListPushProjectQuery = {},
): Promise<IResponsePaginated<PushProject>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await push.listProject({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map((project) => toPushProject(project)),
    total: _total !== null ? Number(_total) : 0,
  };
}

export async function getPushProject(searchCriteria: string) {
  const res = await push.getProject({ path: { searchCriteria } });
  return toPushProject(res.data);
}
