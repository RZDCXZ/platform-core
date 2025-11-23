import { getPriorityAsset } from "@/features/common/media-asset";

import type { FigurineCardGenRecord } from "./types";
import type { FigurineCardGenRecord as BaseFigurineCardGenRecord } from "@haivivi/pal-sdk-ts-fetch";

export function toFigurineCardGenRecord(
  figurineCardGenRecord: BaseFigurineCardGenRecord,
): FigurineCardGenRecord {
  return {
    status: figurineCardGenRecord.status,
    figurine: figurineCardGenRecord.figurine,
    quantity: figurineCardGenRecord.quantity,
    description: figurineCardGenRecord.description,
    id: figurineCardGenRecord.id,
    createAt: figurineCardGenRecord.createAt,
    updateAt: figurineCardGenRecord.updateAt,
    figurineAsset: getPriorityAsset(figurineCardGenRecord.figurine?.figure),
  };
}
