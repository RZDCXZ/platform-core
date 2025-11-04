"use client";

import { useState } from "react";

import { DeviceGiftCard } from "@/features/device-gift-card/type";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { useSearchList } from "@/hooks/use-search-list";

interface HookProp {
  pageSize: number;
  pageIndex: number;
  sorting?: string;
  total: number;
  deviceGiftCards: DeviceGiftCard[];
}

const useHook = ({
  pageSize,
  pageIndex,
  sorting,
  total,
  deviceGiftCards,
}: HookProp) => {
  const [deviceGiftCard, setDeviceGiftCard] = useState<DeviceGiftCard | null>(
    null,
  );
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showRedeemDialog, setShowRedeemDialog] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const searchList = useSearchList({
    defaultValues: {},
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
  };
};

const [useDeviceGiftCard, DeviceGiftCardProvider] =
  createHookedContext(useHook);
export { DeviceGiftCardProvider, useDeviceGiftCard };
