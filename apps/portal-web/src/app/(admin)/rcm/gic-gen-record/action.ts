"use server";

import { revalidatePath } from "next/cache";

import { createGicGenRecordErrCodes } from "@/constants";
import {
  createGicGenRecord,
  GicGenRecord,
  listGicGenRecords,
  ListGicGenRecordsQuery,
  updateGicStatus,
  UpdateGicStatusDto,
} from "@/features/gic-gen-record";
import { makeAction } from "@/lib/action";
import { convertDateToBatch } from "@/lib/date";
import { permissions, routes } from "@/lib/route";
import type { IResponsePaginated } from "@/types/actions";

import { CreateGicGenRecordSchemaType } from "./schema";

export async function listGicGenRecordsAction(
  query: ListGicGenRecordsQuery,
): Promise<IResponsePaginated<GicGenRecord>> {
  const gicGenRecordsResp = await listGicGenRecords(query);
  return {
    result: gicGenRecordsResp.result || [],
    total: gicGenRecordsResp.total || 0,
  };
}

export const updateGicStatusAction = makeAction(
  async (gicGenRecordId: string, data: UpdateGicStatusDto) => {
    await updateGicStatus(gicGenRecordId, data);
    revalidatePath(routes.apps.rcm.gicGenRecord.path, "layout");
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.gicGenRecord.disable],
    },
  },
);

export const createGicGenRecordAction = makeAction(
  async (data: CreateGicGenRecordSchemaType) => {
    const { batchDate, ...rest } = data;
    // 将日期转换为批次 YYYYWW
    const week = convertDateToBatch(batchDate);

    const res = await createGicGenRecord({ ...rest, week });
    revalidatePath(routes.apps.rcm.gicGenRecord.path);
    return res;
  },
  {
    permission: {
      requiredPermissions: [permissions.rcm.gicGenRecord.create],
    },
    customErrorCodes: createGicGenRecordErrCodes,
  },
);
