"use server";

import { revalidatePath } from "next/cache";

import {
  createProduct,
  updateProduct,
  listProducts,
  type ListProductQuery,
  type CreateProductDto,
  type UpdateProductDto,
  deleteProduct,
  type ListProductByPolicyQuery,
} from "@/features/product";
import {
  listResourcePolicy,
  PolicyResourceTypeEnum,
  PolicyScopeLevelEnum,
  type ResourcePolicy,
} from "@/features/resource-policy";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

// 产品列表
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
    const { limit = 20, offset = 0, scope, ...rest } = query;
    // 获取所有产品和访问策略
    const [productsRes, policiesRes] = await Promise.all([
      listProducts({
        ...rest,
        limit: 1000,
        offset: 0,
      }),
      listResourcePolicy({
        scopes: scope.map((v) => `${PolicyScopeLevelEnum.PARTNER}:${v}`),
        resourceType: PolicyResourceTypeEnum.PRODUCT,
        limit: 1000,
      }),
    ]);
    const policyMap = new Map<string, ResourcePolicy>(
      (policiesRes.result as ResourcePolicy[]).map((policy) => [
        policy.resource,
        policy,
      ]),
    );
    // 为每个产品附加访问策略信息
    const result = productsRes.result
      .map((product) => {
        const policy = policyMap.get(product.id);
        if (policy) {
          return {
            ...product,
            accessPolicy: policy,
          };
        }
        return null;
      })
      .filter((product) => product !== null);
    // 处理分页逻辑
    const paginatedResult = result.slice(offset, offset + limit);
    return {
      result: paginatedResult,
      total: result.length,
    };
  },
  { permission: { requiredPermissions: [permissions.dsppm.view] } },
);
// 创建产品
export const createProductAction = makeAction(
  async (product: CreateProductDto) => {
    const res = await createProduct(product);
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
