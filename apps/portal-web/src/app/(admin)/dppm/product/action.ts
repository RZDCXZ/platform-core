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
} from "@/features/product";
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
      requiredPermissions: [permissions.dppm.view],
    },
  },
);

// 创建产品
export const createProductAction = makeAction(
  async (product: CreateProductDto) => {
    const res = await createProduct(product);
    revalidatePath(routes.apps.dppm.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dppm.create],
    },
  },
);

// 更新产品
export const updateProductAction = makeAction(
  async (id: string, product: UpdateProductDto) => {
    const res = await updateProduct(id, product);
    revalidatePath(routes.apps.dppm.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dppm.edit],
    },
  },
);

// 删除产品
export const deleteProductAction = makeAction(
  async (id: string) => {
    const res = await deleteProduct(id);
    revalidatePath(routes.apps.dppm.index.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.dppm.delete],
    },
  },
);
