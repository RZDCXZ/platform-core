import { Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { DeviceSeries } from "@/features/device-series";
import { permissions } from "@/lib/route";

import { CreateDeviceSeriesDialog } from "./create-device-series-dialog";

interface DeviceSeriesTableToolbarProps {
  table?: Table<DeviceSeries>;
  pagination?: React.ReactNode;
}

export function DeviceSeriesTableToolbar({
  pagination,
}: DeviceSeriesTableToolbarProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      <div className="flex justify-start p-4">
        <PermissionGuard
          requiredPermissions={[permissions.dcpam.deviceSeries.create]}
        >
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus size={16} />
            创建设备系列
          </Button>
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
        <CreateDeviceSeriesDialog
          open={showCreateDialog}
          onOpenChange={setShowCreateDialog}
        />
      </div>
    </div>
  );
}
