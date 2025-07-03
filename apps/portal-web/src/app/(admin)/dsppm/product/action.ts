"use server";

import { revalidatePath } from "next/cache";

import dayjs from "@/dayjs-config";
import { getMyInfo } from "@/features/auth";
import { getPartner } from "@/features/partner";
import {
  createProduct,
  updateProduct,
  listProducts,
  type ListProductQuery,
  type CreateProductDto,
  type UpdateProductDto,
  type Product,
  deleteProduct,
  type ListProductByPolicyQuery,
} from "@/features/product";
import {
  listResourcePolicy,
  createResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
  type ResourcePolicyListResult,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

type ResourcePolicyWithProduct = ResourcePolicyListResult & {
  product: Product;
};

export const listProductsAction = makeAction(
  async (query: ListProductQuery) => {
    const res = await listProducts({ ...query });
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dsppm.view],
    },
  },
);
export const listProductsInPartners = makeAction(
  async (query: ListProductByPolicyQuery) => {
    const { limit = 20, offset = 0, scope, ...searchParams } = query;

    const searchFilters: string[] = [];
    if (searchParams.name) {
      searchFilters.push(`name:${searchParams.name}`);
    }
    if (searchParams.model) {
      searchFilters.push(`model:${searchParams.model}`);
    }
    if (searchParams.sku) {
      searchFilters.push(`sku:${searchParams.sku}`);
    }
    if (searchParams.barcode) {
      searchFilters.push(`barcode:${searchParams.barcode}`);
    }

    const policiesRes = await listResourcePolicy({
      scopes: scope.map((v) => `${PolicyScopeLevelEnum.PARTNER}:${v}`),
      resourceType: PolicyResourceTypeEnum.PRODUCT,
      resource: searchParams.id?.toString(),
      filters:
        searchFilters.length > 0
          ? JSON.stringify({ $all: searchFilters })
          : undefined,
      populate: true, // 获取关联的产品详情
      limit,
      offset,
      sort: query.sort,
    });

    const result = policiesRes.result
      .filter((policy): policy is ResourcePolicyWithProduct =>
        Boolean(policy.product),
      )
      .map((policy) => ({
        ...policy.product,
        accessPolicy: {
          id: policy.id,
          scopeLevel: policy.scopeLevel,
          scope: policy.scope,
          resourceType: policy.resourceType,
          resource: policy.resource,
          filters: policy.filters,
          displayName: policy.displayName,
          title: policy.title,
        },
      }));

    return {
      result,
      total: policiesRes.total,
    };
  },
  { permission: { requiredPermissions: [permissions.dsppm.view] } },
);
// 创建产品
export const createProductAction = makeAction(
  async (product: CreateProductDto) => {
    // 创建产品
    const res = await createProduct(product);

    // 获取当前合作伙伴信息
    const currentUser = await getMyInfo();
    const partner = await getPartner(`loginNsKey:${currentUser.scope}`);

    // 为当前合作伙伴创建产品访问策略
    if (partner?.id && res.id) {
      await createResourcePolicy({
        scopeLevel: PolicyScopeLevelEnum.PARTNER,
        resourceType: PolicyResourceTypeEnum.PRODUCT,
        scope: partner.id,
        resource: res.id,
        displayOrder: dayjs().unix(), // 使用当前时间戳作为显示顺序
      });
    }

    revalidatePath(routes.apps.dsppm.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dsppm.create],
    },
  },
);

// 更新产品
export const updateProductAction = makeAction(
  async (id: string, product: UpdateProductDto) => {
    const res = await updateProduct(id, product);
    revalidatePath(routes.apps.dsppm.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dsppm.edit],
    },
  },
);

// 删除产品
export const deleteProductAction = makeAction(
  async (id: string) => {
    await deleteProduct(id);
    revalidatePath(routes.apps.dsppm.index.path);
  },
  {
    permission: {
      requiredPermissions: [permissions.dsppm.delete],
    },
  },
);
