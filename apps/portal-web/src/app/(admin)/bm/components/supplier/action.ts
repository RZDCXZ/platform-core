"use server";

import { revalidatePath } from "next/cache";

import { supplierErrCodes } from "@/constants";
import {
  ListSupplierQuery,
  CreateSupplierDto,
  UpdateSupplierDto,
  createSupplier,
  deleteSupplier,
  listSuppliers,
  updateSupplier,
} from "@/features/supplier";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const listSuppliersAction = makeAction(
  async (query: ListSupplierQuery = {}) => {
    const res = await listSuppliers({
      limit: 1000,
      ...query,
    });
    return res.result;
  },
  { permission: { requiredPermissions: [permissions.bm.supplier.view] } },
);

export const createSupplierAction = makeAction(
  async (supplier: CreateSupplierDto, isRevalidate = true) => {
    const res = await createSupplier(supplier);
    if (isRevalidate) {
      revalidatePath(routes.apps.bm.index.path, "layout");
    }
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.bm.supplier.manage] },
    customErrorCodes: supplierErrCodes,
  },
);

export const deleteSupplierAction = makeAction(
  async (id: string, isRevalidate = true) => {
    await deleteSupplier(id);
    if (isRevalidate) {
      revalidatePath(routes.apps.bm.index.path, "layout");
    }
    return { success: true };
  },
  {
    permission: { requiredPermissions: [permissions.bm.supplier.manage] },
  },
);

export const updateSupplierAction = makeAction(
  async (id: string, supplier: UpdateSupplierDto, isRevalidate = true) => {
    const res = await updateSupplier(id, supplier);
    if (isRevalidate) {
      revalidatePath(routes.apps.bm.index.path, "layout");
    }
    return res;
  },
  {
    permission: { requiredPermissions: [permissions.bm.supplier.manage] },
    customErrorCodes: supplierErrCodes,
  },
);
