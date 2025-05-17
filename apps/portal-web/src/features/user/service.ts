"use server";

import { auth } from "src/lib/sdk";

import type { IResponsePaginated } from "@/types/actions";

import { toUser } from "./dto";

import type {
  CreateUserDto,
  ListUsersQuery,
  UpdateUserDto,
  User,
} from "./types";

/**
 * 列出 user
 * @param query - 查询条件
 * @returns user 列表
 */
export async function listUsers(
  query: ListUsersQuery = {},
): Promise<IResponsePaginated<User>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await auth.listUsers({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toUser),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建用户
 * @param dto - 用户属性
 */
export async function createUser(dto: CreateUserDto): Promise<User> {
  dto.roles = dto.roles ?? [];

  // add "biz:user" role
  if (!dto.roles.includes("biz:user")) {
    dto.roles.push("biz:user");
  }
  const res = await auth.createUser({
    body: dto,
  });

  return toUser(res.data);
}

/**
 * 删除用户
 * @param id - ID
 */
export async function deleteUser(id: string): Promise<void> {
  const res = await auth.deleteUser({
    path: {
      userId: id,
    },
  });
  return res.data;
}

/**
 * 更新用户
 * @param id - ID
 * @param dto - 用户属性
 */
export async function updateUser(
  id: string,
  dto: UpdateUserDto,
): Promise<User | undefined> {
  // 通过 SDK 获取当前 user 的完整数据
  const currentUser = await auth.getUser({
    path: {
      userId: id,
    },
  });
  //从当前partner中提取roles并过滤以非“pt”开头的角色
  const currentRoles = currentUser.data.roles ?? [];
  const nonPtRoles = currentRoles.filter((role) => !role.startsWith("pt:"));

  const mergedRoles = [...nonPtRoles, ...(dto.roles ?? [])];
  dto.roles = mergedRoles;

  const res = await auth.updateUser({
    path: {
      userId: id,
    },
    body: dto,
  });
  return toUser(res.data);
}

/**
 * 获取用户详情
 * @param id - ID
 * @returns 用户详情
 */
export async function getUser(id: string): Promise<User | undefined> {
  const res = await auth.getUser({
    path: {
      userId: id,
    },
  });
  return toUser(res.data);
}

export async function getMyInfo(): Promise<User | undefined> {
  const res = await auth.getMyInfo();
  return toUser(res.data);
}
