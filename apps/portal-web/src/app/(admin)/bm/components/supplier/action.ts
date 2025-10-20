"use server";

import { revalidatePath } from "next/cache";

import { ListSupplierQuery, deleteSupplier, listSuppliers } from "@/features/supplier";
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

export const deleteSupplierAction = makeAction(
  async (id: string) => {
    await deleteSupplier(id);
    revalidatePath(routes.apps.bm.index.path, "layout");
    return { success: true };
  },
  {
    permission: { requiredPermissions: [permissions.bm.supplier.delete] },
  },
);
