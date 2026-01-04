"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { permissions } from "@/lib/route";

import { CreateDeviceSellerModal } from "./create-device-seller";

interface DeviceSellerTableToolbarProps {
  pagination?: React.ReactNode;
}

export function DeviceSellerTableToolbar({
  pagination,
}: DeviceSellerTableToolbarProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <>
      <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
        <PermissionGuard
          requiredPermissions={[permissions.partner.deviceSeller.create]}
        >
          <ResponsiveButton
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => setShowCreateModal(true)}
            variant="outline"
            icon={Plus}
            label="创建销售渠道"
          />
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>

      <CreateDeviceSellerModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </>
  );
}
