"use server";

import { revalidatePath } from "next/cache";

import { partnerErrCodes } from "@/constants";
import dayjs from "@/dayjs-config";
import {
  getNamespace,
  listNamespaces,
  listScopes,
  restrictNsUserRoles,
} from "@/features/namespace";
import type {
  CreatePartnerDto,
  ListPartnerQuery,
  UpdatePartnerDto,
} from "@/features/partner";
import {
  listPartners,
  createPartner,
  updatePartner,
  getPartner,
  deletePartner,
} from "@/features/partner";
import { listProducts } from "@/features/product";
import {
  createResourcePolicy,
  deleteResourcePolicy,
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

interface UpdatePartnerWithProductsDto extends UpdatePartnerDto {
  products?: string[];
}

export const listPartnerAction = makeAction(
  async (query: ListPartnerQuery) => {
    const res = await listPartners(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.view],
    },
  },
);

export const createPartnerWithBaseInfo = makeAction(
  async (
    dto: Pick<CreatePartnerDto, "name" | "loginEmailDomain" | "loginNsKey">,
  ) => {
    const created = await createPartner(dto);
    revalidatePath(routes.apps.partner.index.path);
    return created;
  },
  {
    customErrorCodes: partnerErrCodes,
    permission: {
      requiredPermissions: [permissions.partner.create],
    },
  },
);

export const deletePartnerById = makeAction(
  async (id: string) => {
    await deletePartner(id);
    revalidatePath(routes.apps.partner.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.delete],
    },
  },
);

export const updqatePartnerById = makeAction(
  async (id: string, dto: UpdatePartnerWithProductsDto) => {
    const retainRoleRegexes: string[] = ["^biz:.*", "^sys:.*"];
    const updated = await updatePartner(id, dto);

    if (updated?.loginNsKey) {
      const scope = await getNamespace(updated.loginNsKey);
      if (scope) {
        await restrictNsUserRoles(scope.id, {
          roles: dto.acl?.roles || [],
          retainRoleRegexes,
        });
      }
    }
    const policyProductsRes = await listResourcePolicy({
      scopes: [`${PolicyScopeLevelEnum.PARTNER}:${id}`],
      resourceType: PolicyResourceTypeEnum.PRODUCT,
      limit: 1000,
    });
    // 提取访问策略中所有resource字段
    const existingResources = new Set(
      policyProductsRes.result.map((item) => item.resource),
    );
    // 提取选中的产品数据范围ID
    const targetProductIds = new Set(dto.products);
    // 需要删除的项：访问策略中有、产品数据范围中没有
    const toDelete = policyProductsRes.result.filter(
      (item) => !targetProductIds.has(item.resource),
    );
    toDelete.length > 0 &&
      toDelete.forEach(async (item) => {
        item.id && (await deleteResourcePolicy(item.id));
      });
    // 需要新增的项：产品数据范围中有、访问策略中没有
    const toAdd = dto.products?.filter(
      (productId) => !existingResources.has(productId),
    );
    toAdd &&
      toAdd.forEach(async (productId, index) => {
        await createResourcePolicy({
          scopeLevel: PolicyScopeLevelEnum.PARTNER,
          resourceType: PolicyResourceTypeEnum.PRODUCT,
          scope: id,
          resource: productId,
          displayOrder: dayjs().unix() + (index || 0), // 使用当前时间戳确保唯一性
        });
      });

    revalidatePath(routes.apps.partner.index.path);
    return updated;
  },
  {
    customErrorCodes: partnerErrCodes,
    permission: {
      requiredPermissions: [permissions.partner.edit],
    },
  },
);

export const getPartnerById = makeAction(
  async (id: string) => {
    const partner = await getPartner(id);
    return partner;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.view],
    },
  },
);

export const listAllNamespaces = makeAction(
  async () => {
    const res = await listNamespaces({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.edit],
    },
  },
);

export const listAllScopes = makeAction(
  async () => {
    const res = await listScopes({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.edit],
    },
  },
);

export const listAllProducts = makeAction(
  async () => {
    const res = await listProducts({ limit: 1000 });
    return res.result;
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.edit],
    },
  },
);

export const getPartnerResourcePolicies = makeAction(
  async (partnerId: string) => {
    const res = await listResourcePolicy({
      scopes: [`${PolicyScopeLevelEnum.PARTNER}:${partnerId}`],
      resourceType: PolicyResourceTypeEnum.PRODUCT,
      limit: 1000,
    });
    // 返回产品ID数组
    return res.result.map((policy) => policy.resource);
  },
  {
    permission: {
      requiredPermissions: [permissions.partner.view],
    },
  },
);
