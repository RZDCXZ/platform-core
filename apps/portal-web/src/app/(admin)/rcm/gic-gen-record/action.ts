"use server";

import { revalidatePath } from "next/cache";

import {
  createGicGenRecord,
  listGicGenRecords,
  ListGicGenRecordsQuery,
  updateGicStatus,
  UpdateGicStatusDto,
} from "@/features/gic-gen-record";
import { listGiftCards } from "@/features/gift-card";
import { makeAction } from "@/lib/action";
import { convertDateToBatch } from "@/lib/date";
import { permissions, routes } from "@/lib/route";
import type { IResponsePaginated } from "@/types/actions";

import { CreateGicGenRecordSchemaType } from "./schema";
import { GicGenRecordWithExpandInfo } from "./types";

export async function listGicGenRecordsAction(
  query: ListGicGenRecordsQuery,
): Promise<IResponsePaginated<GicGenRecordWithExpandInfo>> {
  const gicGenRecordsResp = await listGicGenRecords(query);

  // 批量查询每个生成记录的禁用数量
  const records = gicGenRecordsResp.result || [];
  const recordsWithDisabledCount = await Promise.all(
    records.map(async (record): Promise<GicGenRecordWithExpandInfo> => {
      if (!record.id) {
        return {
          ...record,
          disabledCount: 0,
        };
      }
      try {
        const giftCardsRes = await listGiftCards({
          genRecordId: record.id,
          isActive: false,
        });
        return {
          ...record,
          disabledCount: giftCardsRes.total || 0,
        };
      } catch (error) {
        console.error(error);
        return {
          ...record,
          disabledCount: 0,
        };
      }
    }),
  );
  return {
    result: recordsWithDisabledCount,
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
  },
);
