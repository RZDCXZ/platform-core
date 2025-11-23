"use client";

import { useMemo, useState } from "react";

import { Campaign } from "@/features/campaign";
import { DeviceGiftCard } from "@/features/device-gift-card/type";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

import { searchDeviceGiftCardSchema, SearchDeviceGiftCardSchemaType } from "./schema";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  deviceGiftCards: DeviceGiftCard[];
  campaigns: Campaign[];
  tags: string[];
}

const useHook = ({
  pageSize,
  pageIndex,
  sorting,
  total,
  deviceGiftCards,
  campaigns,
  tags,
}: HookProp) => {
  const [deviceGiftCard, setDeviceGiftCard] = useState<DeviceGiftCard | null>(
    null,
  );
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const searchList = useSearchList<SearchDeviceGiftCardSchemaType>({
    defaultValues: {
      code: "",
      campaignId: "",
      useAt: {
        start: null,
        end: null,
      },
      expireAt: {
        start: null,
        end: null,
      },
      tags: [],
      sn: "",
    },
    schema: searchDeviceGiftCardSchema,
    pageSize,
    pageIndex,
    sorting,
  });

  const showDeviceGiftCardDetail = (deviceGiftCard: DeviceGiftCard) => {
    setDeviceGiftCard(deviceGiftCard);
    setShowDetailDialog(true);
  };
  const hideDeviceGiftCardDetail = () => {
    setDeviceGiftCard(null);
    setShowDetailDialog(false);
  };

  const showDeviceGiftCardRedeem = (deviceGiftCard: DeviceGiftCard) => {
    setDeviceGiftCard(deviceGiftCard);
    setShowRedeemDialog(true);
  };
  const hideDeviceGiftCardRedeem = () => {
    setShowRedeemDialog(false);
  };

  const campaignOptions = useMemo(
    () =>
      campaigns.map((item) => ({
        label: item.name,
        value: item.id,
      })),
    [campaigns],
  );

  const tagOptions = useMemo(
    () =>
      tags.map((item) => ({
        label: item,
        value: item,
      })),
    [tags],
  );

  return {
    ...searchList,
    deviceGiftCards,
    total,
    sorting,
    showDetailDialog,
    showDeviceGiftCardDetail,
    hideDeviceGiftCardDetail,
    showRedeemDialog,
    showDeviceGiftCardRedeem,
    hideDeviceGiftCardRedeem,
    deviceGiftCard,
    showCreateDialog,
    setShowCreateDialog,
    campaignOptions,
    tagOptions,
    showExportDialog,
    setShowExportDialog,
    tags,
  };
};

const [useDeviceGiftCard, DeviceGiftCardProvider] =
  createHookedContext(useHook);
export { DeviceGiftCardProvider, useDeviceGiftCard };
