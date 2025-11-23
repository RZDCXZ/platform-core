"use client";

import { useMemo, useState } from "react";

import { Character } from "@/features/character";
import { FigurineCard } from "@/features/figurine-card/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import {
  searchFigurineCardSchema,
  SearchFigurineCardSchemaType,
} from "./schema";

interface HookProp {
  figurineCards: FigurineCard[];
  characters: Character[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  figurineCards,
  characters,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const [figurineCard, setFigurineCard] = useState<FigurineCard | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const searchList = useSearchList<SearchFigurineCardSchemaType>({
    defaultValues: {
      code: "",
      characterId: "",
      useBy: "",
      useAt: {
        start: null,
        end: null,
      },
      createAt: {
        start: null,
        end: null,
      },
      updateAt: {
        start: null,
        end: null,
      },
    },
    schema: searchFigurineCardSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const characterOptions = useMemo(
    () =>
      characters.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [characters],
  );

  const showFigurineCardDetail = (figurineCard: FigurineCard) => {
    setFigurineCard(figurineCard);
    setShowDetailDialog(true);
  };

  const hideFigurineCardDetail = () => {
    setFigurineCard(null);
    setShowDetailDialog(false);
  };

  const showFigurineCardRedeem = (figurineCard: FigurineCard) => {
    setFigurineCard(figurineCard);
    setShowRedeemDialog(true);
  };

  const hideFigurineCardRedeem = () => {
    setFigurineCard(null);
    setShowRedeemDialog(false);
  };

  return {
    ...searchList,
    figurineCards,
    total,
    characterOptions,
    figurineCard,
    showDetailDialog,
    showFigurineCardDetail,
    hideFigurineCardDetail,
    showRedeemDialog,
    showFigurineCardRedeem,
    hideFigurineCardRedeem,
    showCreateDialog,
    setShowCreateDialog,
  };
};

const [useFigurineCard, FigurineCardProvider] = createHookedContext(useHook);
export { FigurineCardProvider, useFigurineCard };
