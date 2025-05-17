"use server";

import { portal } from "@/lib/sdk";
import type { IResponsePaginated } from "@/types/actions";

import { toPartner } from "./dto";

import type {
  CreatePartnerDto,
  ListPartnerQuery,
  Partner,
  UpdatePartnerDto,
} from "./types";

/**
 * 列出合作伙伴
 * @param query - 查询条件
 * @returns 合作伙伴列表
 */
export async function listPartners(
  query: ListPartnerQuery = {},
): Promise<IResponsePaginated<Partner>> {
  const { limit = 10, offset = 0, sort, ...filter } = query;
  const res = await portal.listPartner({
    query: {
      _limit: limit,
      _offset: offset,
      _sort: sort,
      ...filter,
    },
  });
  const _total = res.response.headers.get("x-total-count");
  return {
    result: res.data.map(toPartner),
    total: _total !== null ? Number(_total) : 0,
  };
}

/**
 * 创建合作伙伴
 * @param dto - 合作伙伴属性
 */
export async function createPartner(dto: CreatePartnerDto): Promise<Partner> {
  dto.acl = dto.acl || {};
  dto.acl.roles = dto.acl.roles || [];

  // add "biz:user" role
  if (!dto.acl.roles.includes("biz:user")) {
    dto.acl.roles.push("biz:user");
  }
  const res = await portal.createPartner({
    body: dto,
  });
  return toPartner(res.data);
}

/**
 * 删除合作伙伴
 * @param id - ID
 */
export async function deletePartner(id: string): Promise<void> {
  const res = await portal.deletePartner({
    path: {
      searchCriteria: id,
    },
  });
  return res.data;
}

/**
 * 更新合作伙伴
 * @param id - ID
 * @param dto - 合作伙伴属性
 */
export async function updatePartner(
  id: string,
  dto: UpdatePartnerDto,
): Promise<Partner | undefined> {
  // 通过 SDK 获取当前 partner 的完整数据
  const currentPartner = await portal.getPartner({
    path: {
      searchCriteria: id,
    },
  });

  //从当前partner中提取roles并过滤以非“pt”开头的角色
  const currentRoles = currentPartner.data.acl?.roles || [];
  const nonPtRoles = currentRoles.filter((role) => !role.startsWith("pt:"));

  const mergedRoles = [...nonPtRoles, ...(dto.acl?.roles || [])];
  dto.acl = dto.acl || {};
  dto.acl.roles = mergedRoles;

  const res = await portal.updatePartner({
    path: {
      searchCriteria: id,
    },
    body: dto,
  });
  return toPartner(res.data);
}

/**
 * 获取合作伙伴详情
 * @param id - ID
 * @returns 合作伙伴详情
 */
export async function getPartner(
  searchCriteria: string,
): Promise<Partner | undefined> {
  const res = await portal.getPartner({
    path: {
      searchCriteria,
    },
  });
  return toPartner(res.data);
}
