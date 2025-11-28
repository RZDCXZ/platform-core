"use server";

import {
  listGicGenRecords,
  ListGicGenRecordsQuery,
} from "@/features/gic-gen-record";
import { listGiftCards } from "@/features/gift-card";
import type { IResponsePaginated } from "@/types/actions";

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
