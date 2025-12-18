"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import type { DeviceMfr } from "@/features/device-mfr";
import { permissions } from "@/lib/route";

import { CreateDeviceMfrDialog } from "./create-device-mfr-dialog";

interface DeviceMfrTableToolbarProps {
  table?: Table<DeviceMfr>;
  pagination?: React.ReactNode;
}

export function DeviceMfrTableToolbar({
  pagination,
}: DeviceMfrTableToolbarProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <PermissionGuard requiredPermissions={[permissions.dlm.deviceMfr.create]}>
        <div className="inline-flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus size={16} />
            创建制造商
          </Button>
        </div>
      </PermissionGuard>
      <div className="ml-auto">{pagination}</div>

      <CreateDeviceMfrDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />
    </div>
  );
}

