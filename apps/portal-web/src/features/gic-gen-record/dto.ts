import type { GicGenRecord } from "./type";
import type { GicGenRecord as BaseGicGenRecord } from "@haivivi/pal-sdk-ts-fetch";

export function toGicGenRecord(gicGenRecord: BaseGicGenRecord): GicGenRecord {
  return {
    id: gicGenRecord.id,
    generalCampaign: gicGenRecord.generalCampaign,
    deviceSellerId: gicGenRecord.deviceSellerId,
    deviceMfrId: gicGenRecord.deviceMfrId,
    week: gicGenRecord.week,
    tags: gicGenRecord.tags,
    quantity: gicGenRecord.quantity,
    createAt: gicGenRecord.createAt,
    status: gicGenRecord.status,
    updateAt: gicGenRecord.updateAt,
    createBy: gicGenRecord.createBy,
    updateBy: gicGenRecord.updateBy,
    inactiveCount: gicGenRecord.inactiveCount,
  };
}
