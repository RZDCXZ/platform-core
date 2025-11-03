import { getPriorityAsset } from "@/features/common/media-asset";

import { type FigurineCard } from "./types";

import type { FigurineCard as BaseFigurineCard } from "@haivivi/pal-sdk-ts-fetch";

export const toFigurineCard = (
  figurineCard: BaseFigurineCard,
): FigurineCard => ({
  id: figurineCard.id,
  code: figurineCard.code,
  figurine: figurineCard.figurine,
  useAt: figurineCard.useAt,
  useBy: figurineCard.useBy,
  genRecordId: figurineCard.genRecordId,
  uftId: figurineCard.uftId,
  createAt: figurineCard.createAt,
  createBy: figurineCard.createBy,
  updateBy: figurineCard.updateBy,
  updateAt: figurineCard.updateAt,
  figurineAsset: getPriorityAsset(figurineCard.figurine?.figure),
  characterAvatarAsset: getPriorityAsset(
    figurineCard.figurine?.character?.mediaAssets?.avatar,
  ),
});
