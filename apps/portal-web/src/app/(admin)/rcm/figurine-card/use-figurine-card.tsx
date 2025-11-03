"use client";

import { useState } from "react";

import { FigurineCard } from "@/features/figurine-card/types";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

interface HookProp {
  figurineCards: FigurineCard[];
  total: number;
  pageSize: number;
  pageIndex: number;
  sorting?: string;
}

const useHook = ({
  figurineCards,
  pageSize,
  pageIndex,
  sorting,
  total,
}: HookProp) => {
  const [figurineCard, setFigurineCard] = useState<FigurineCard | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  const searchList = useSearchList({
    defaultValues: {},
    pageSize,
    pageIndex,
    sorting,
  });

  const showFigurineCardDetail = (figurineCard: FigurineCard) => {
    setFigurineCard(figurineCard);
    setShowDetailDialog(true);
  };

  const hideFigurineCardDetail = () => {
    setFigurineCard(null);
    setShowDetailDialog(false);
  };

  return {
    ...searchList,
    figurineCards,
    total,
    figurineCard,
    showDetailDialog,
    showFigurineCardDetail,
    hideFigurineCardDetail,
  };
};

const [useFigurineCard, FigurineCardProvider] =
  createHookedContext(useHook);
export { FigurineCardProvider, useFigurineCard };

