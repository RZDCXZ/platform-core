"use client";

import { useMemo, useState } from "react";

import { DeviceMfr, DeviceSeller } from "@/features";
import { GeneralCampaign } from "@/features/general-campaign";
import { GiftCard } from "@/features/gift-card";
import { Plan } from "@/features/plan";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchGiftCardSchema, SearchGiftCardSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  giftCards: GiftCard[];
  generalCampaigns: GeneralCampaign[];
  tags: string[];
  mfrs: DeviceMfr[];
  sellers: DeviceSeller[];
  plans: Plan[];
}

const useHook = ({
  pageSize,
  pageIndex,
  sorting,
  total,
  giftCards,
  generalCampaigns,
  tags,
  mfrs,
  sellers,
  plans,
}: HookProp) => {
  const [giftCard, setGiftCard] = useState<GiftCard | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);

  const searchList = useSearchList<SearchGiftCardSchemaType>({
    defaultValues: {
      code: "",
      generalCampaignId: "",
      useAt: {
        start: null,
        end: null,
      },
      expireAt: {
        start: null,
        end: null,
      },
      tags: [],
      week: "",
      deviceMfrId: [],
      deviceSellerId: [],
    },
    schema: searchGiftCardSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const showGiftCardDetail = (giftCard: GiftCard) => {
    setGiftCard(giftCard);
    setShowDetailDialog(true);
  };
  const hideGiftCardDetail = () => {
    setGiftCard(null);
    setShowDetailDialog(false);
  };

  const showGiftCardRedeem = (giftCard: GiftCard) => {
    setGiftCard(giftCard);
    setShowRedeemDialog(true);
  };
  const hideGiftCardRedeem = () => {
    setShowRedeemDialog(false);
  };

  const generalCampaignOptions = useMemo(
    () =>
      generalCampaigns.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [generalCampaigns],
  );

  const mfrOptions = useMemo(
    () =>
      mfrs.map((item) => ({
        label: item.mfrName,
        value: item.id,
      })),
    [mfrs],
  );

  const sellerOptions = useMemo(
    () =>
      sellers.map((item) => ({
        label: item.sellerName,
        value: item.id,
      })),
    [sellers],
  );

  const tagOptions = useMemo(
    () =>
      tags.map((item) => ({
        label: item,
        value: item,
      })),
    [tags],
  );

  const planOptions = useMemo(
    () =>
      plans.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [plans],
  );

  return {
    ...searchList,
    giftCards,
    total,
    sorting,
    showDetailDialog,
    showGiftCardDetail,
    hideGiftCardDetail,
    showRedeemDialog,
    showGiftCardRedeem,
    hideGiftCardRedeem,
    giftCard,
    generalCampaignOptions,
    tagOptions,
    tags,
    mfrOptions,
    sellerOptions,
    mfrs,
    sellers,
    planOptions,
    generalCampaigns,
  };
};

const [useGiftCard, GiftCardProvider] = createHookedContext(useHook);
export { GiftCardProvider, useGiftCard };
