"use server";

import { ListSupplierQuery, listSuppliers } from "@/features/supplier";
import { makeAction } from "@/lib/action";
import { permissions } from "@/lib/route";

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
