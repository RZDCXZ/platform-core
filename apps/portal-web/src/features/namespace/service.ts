"use server";

import { auth } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toNamespace } from "./dto";

import type {
  CreateNamespaceDto,
  ListNamespacesQuery,
  Namespace,
  RestrictNamespaceRolesDto,
  UpdateNamespaceDto,
} from "./types";

/**
 * 列出 namespace
 * @param query - 查询条件
 * @returns namespace 列表
 */
export async function listNamespaces(
  query: ListNamespacesQuery = {},
): Promise<IResponsePaginated<Namespace>> {
  const { limit = 20, offset = 0, sort, ...filter } = query;
  const res = await auth.listNamespaces({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toNamespace),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 列出 Scope
 * @param query - 查询条件
 * @returns namespace 列表
 */
export async function listScopes(
  query: ListNamespacesQuery = {},
): Promise<IResponsePaginated<Namespace>> {
  const { limit = 20, offset = 0, sort, count = true, ...filter } = query;
  const res = await auth.listScopes({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      _count: count,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toNamespace),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建 namespace
 * @param dto - namespace 属性
 */
export async function createNamespace(
  dto: CreateNamespaceDto,
): Promise<Namespace> {
  const res = await auth.createNamespace({
    body: dto,
  });
  return toNamespace(res.data);
}

/**
 * 删除 namespace
 * @param id - ID
 */
export async function deleteNamespace(id: string): Promise<void> {
  const res = await auth.deleteNamespace({
    path: {
      namespaceId: id,
    },
  });
  return res.data;
}

/**
 * 更新 namespace
 * @param id - ID
 * @param dto - namespace 属性
 */
export async function updateNamespace(
  id: string,
  dto: UpdateNamespaceDto,
): Promise<Namespace | undefined> {
  // 获取当前的 namespace
  const currentNamespace = await auth.getNamespace({
    path: {
      namespaceIdOrNs: id,
    },
  });

  // 提取非 pt 开头的角色
  const nonPtRoles =
    currentNamespace.data.registerDefaultRoles?.filter(
      (role) => !role.startsWith("pt:"),
    ) || [];
  const mergedRoles = [...nonPtRoles, ...(dto.registerDefaultRoles || [])];
  dto.registerDefaultRoles = mergedRoles;

  const res = await auth.updateNamespace({
    path: {
      namespaceId: id,
    },
    body: dto,
  });
  return toNamespace(res.data);
}

/**
 * 获取 namespace 详情
 * @param idOrNs - ID 或者 Ns
 * @returns namespace 详情
 */
export async function getNamespace(
  idOrNs: string,
): Promise<Namespace | undefined> {
  const res = await auth.getNamespace({
    path: {
      namespaceIdOrNs: idOrNs,
    },
  });
  return toNamespace(res.data);
}

/**
 * 过滤 ns 和 user 的角色
 * @param idOrNs - ID 或者 Ns
 * @returns namespace 详情
 */
export async function restrictNsUserRoles(
  namespaceId: string,
  dto: RestrictNamespaceRolesDto,
): Promise<void> {
  await auth.restrictNsUserRoles({
    path: {
      namespaceId,
    },
    body: dto,
  });
}
