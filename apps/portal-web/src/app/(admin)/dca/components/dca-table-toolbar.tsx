"use client";

import { Shuffle, TimerReset } from "lucide-react";
import { useState } from "react";

import { useDca } from "@/app/(admin)/dca/context";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { CharacterSwitchTunedLLM } from "./batch-reset-status";

export function DcaTableToolbar({
  pagination,
  canReset = false,
}: {
  pagination?: React.ReactNode;
  canReset?: boolean;
}) {
  const { setBatchAssignDialogOpen } = useDca();
  const [showResetDrawer, setShowResetDrawer] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="flex gap-2">
        <PermissionGuard requiredPermissions={[permissions.dca.edit]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setBatchAssignDialogOpen(true);
            }}
            variant="outline"
          >
            <Shuffle size={16} />
            批量分配
          </Button>
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.dca.reset]}>
          {canReset && (
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              onClick={() => {
                setShowResetDrawer(true);
              }}
              variant="outline"
            >
              <TimerReset size={16} />
              批量重置
            </Button>
          )}
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
      <CharacterSwitchTunedLLM
        open={showResetDrawer}
        onOpenChange={setShowResetDrawer}
      />
    </div>
  );
}
