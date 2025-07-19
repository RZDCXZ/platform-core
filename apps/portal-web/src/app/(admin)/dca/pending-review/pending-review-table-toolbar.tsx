"use client";

import { type Table } from "@tanstack/react-table";
import { Shuffle } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type DigitalContentDraft } from "@/features/digital-content-draft";
import { permissions } from "@/lib/route";

import { usePendingReview } from "./use-pending-review";

interface PendingReviewTableToolbarProps {
  table?: Table<DigitalContentDraft>;
  pagination?: React.ReactNode;
}

export function PendingReviewTableToolbar({
  pagination,
}: PendingReviewTableToolbarProps) {
  const { setBatchAssignDialogOpen } = usePendingReview();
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
      </div>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
