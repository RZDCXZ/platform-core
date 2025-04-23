"use server";

import { revalidatePath } from "next/cache";

import {
  createErpSyncRecord,
  deleteErpSyncRecord,
  listErpSyncRecord,
} from "@/features/erp-sync";
import type {
  CreateERPSyncRecordDto,
  ListErpSyncRecordQuery,
} from "@/features/erp-sync";
import { getPartner } from "@/features/partner";
import { makeAction } from "@/lib/action";
import { permissions, routes } from "@/lib/route";

export const getPartnerId = makeAction(
  async (scope: string) => {
    return getPartner(`loginNsKey:${scope}`);
  },
  {
    permission: {
      requiredPermissions: [permissions.erpSync.view],
    },
  },
);
export const listErpSyncRecordByPartner = makeAction(
  async (query: ListErpSyncRecordQuery) => {
    const res = await listErpSyncRecord(query);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.erpSync.view],
    },
  },
);
export const createErpSyncRecordWithBaseInfo = makeAction(
  async (dto: CreateERPSyncRecordDto) => {
    const created = await createErpSyncRecord(dto);
    revalidatePath(routes.apps.stock.erpSync.index.path);
    return created;
  },
  {
    permission: {
      requiredPermissions: [permissions.erpSync.create],
    },
  },
);

export const deleteErpSyncRecordById = makeAction(
  async (id: string) => {
    await deleteErpSyncRecord(id);
    revalidatePath(routes.apps.stock.erpSync.index.path);
    return true;
  },
  {
    permission: {
      requiredPermissions: [permissions.erpSync.delete],
    },
  },
);
