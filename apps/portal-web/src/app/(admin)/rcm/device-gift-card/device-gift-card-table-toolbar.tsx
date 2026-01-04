"use client";

import { Download, Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { permissions } from "@/lib/route";

import { useDeviceGiftCard } from "./use-device-gift-card";

export function DeviceGiftCardTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const { setShowCreateDialog, setShowExportDialog, deviceGiftCards } =
    useDeviceGiftCard();

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="flex gap-2">
        <PermissionGuard
          requiredPermissions={[permissions.rcm.deviceGiftCard.create]}
        >
          <ResponsiveButton
            icon={Plus}
            label="新建礼品卡"
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            onClick={() => setShowCreateDialog(true)}
          />
        </PermissionGuard>

        <PermissionGuard
          requiredPermissions={[permissions.rcm.deviceGiftCard.export]}
        >
          <ResponsiveButton
            icon={Download}
            label="导出"
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            onClick={() => setShowExportDialog(true)}
            disabled={deviceGiftCards.length === 0}
          />
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
