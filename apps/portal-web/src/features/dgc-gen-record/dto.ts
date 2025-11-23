import type { DgcGenRecord } from "./type";
import type { DgcGenRecord as BaseDgcGenRecord } from "@haivivi/pal-sdk-ts-fetch";

export function toDgcGenRecord(dgcGenRecord: BaseDgcGenRecord): DgcGenRecord {
  return {
    id: dgcGenRecord.id,
    campaign: dgcGenRecord.campaign,
    tags: dgcGenRecord.tags,
    quantity: dgcGenRecord.quantity,
    createAt: dgcGenRecord.createAt,
  };
}
