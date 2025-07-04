"use server";

import { revalidatePath } from "next/cache";

import { resellerErrCodes } from "@/constants";
import dayjs from "@/dayjs-config";
import { getMyInfo } from "@/features/auth";
import { getPartner } from "@/features/partner";
import {
  createReseller,
  deleteReseller,
  getReseller,
  listReseller,
  updateReseller,
} from "@/features/reseller";
import type {
  CreateResellerDto,
  ListResellerByPolicyQuery,
  ListResellerQuery,
  Reseller,
  UpdateResellerDto,
} from "@/features/reseller";
import {
  createResourcePolicy,
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
  type ResourcePolicyListResult,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";
type ResourcePolicyWithReseller = ResourcePolicyListResult & {
  reseller: Reseller;
};
export const listResellerByPartner = makeAction(
  async (query: ListResellerQuery) => {
    const res = await listReseller(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.reseller.view],
    },
  },
);
export const listResellersInPartners = makeAction(
  async (query: ListResellerByPolicyQuery) => {
    const { limit = 20, offset = 0, scope, ...searchParams } = query;
    const searchFilters: string[] = [];
    if (searchParams.name_like) {
      searchFilters.push(`name:${searchParams.name_like}`);
    }
    const policiesRes = await listResourcePolicy({
      scopes: [`${PolicyScopeLevelEnum.PARTNER}:${scope}`],
      resourceType: PolicyResourceTypeEnum.RESELLER,
      filters:
        searchFilters.length > 0
          ? JSON.stringify({ $all: searchFilters })
          : undefined,
      populate: true, // 获取关联的经销商详情
      limit,
      offset,
      sort: query.sort,
    });
    const result = policiesRes.result
      .filter((policy): policy is ResourcePolicyWithReseller =>
        Boolean(policy.reseller),
      )
      .map((policy) => ({
        ...policy.reseller,
      }));
    return {
      result,
      total: policiesRes.total,
    };
  },
  { permission: { requiredPermissions: [permissions.reseller.view] } },
);
export const createResellerWithBaseInfo = makeAction(
  async (dto: Pick<CreateResellerDto, "name" | "bu">) => {
    const res = await createReseller(dto);
    // 获取当前合作伙伴信息
    const currentUser = await getMyInfo();
    const partner = await getPartner(`loginNsKey:${currentUser.scope}`);
    // 为当前合作伙伴创建经销商访问策略
    if (partner?.id && res.id) {
      await createResourcePolicy({
        scopeLevel: PolicyScopeLevelEnum.PARTNER,
        resourceType: PolicyResourceTypeEnum.RESELLER,
        scope: partner.id,
        resource: res.id,
        displayOrder: dayjs().unix(), // 使用当前时间戳作为显示顺序
      });
    }
    revalidatePath(routes.apps.stock.reseller.index.path);
    return res;
  },
  {
    customErrorCodes: resellerErrCodes,
    permission: {
      requiredPermissions: [permissions.reseller.create],
    },
  },
);

export const deleteResellerById = makeAction(
  async (id: string) => {
    await deleteReseller(id);
    revalidatePath(routes.apps.stock.reseller.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.reseller.delete],
    },
  },
);

export const updateResellerById = makeAction(
  async (id: string, dto: Pick<UpdateResellerDto, "name" | "bu">) => {
    const updated = await updateReseller(id, dto);
    revalidatePath(routes.apps.stock.reseller.index.path);
    return updated;
  },
  {
    customErrorCodes: resellerErrCodes,
    permission: {
      requiredPermissions: [permissions.reseller.edit],
    },
  },
);

export const getResellerById = makeAction(
  async (id: string) => getReseller(id),
  {
    permission: {
      requiredPermissions: [permissions.reseller.view],
    },
  },
);
