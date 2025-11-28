"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { CreateGicGenRecord } from "./create-gic-gen-record";

interface GicGenRecordTableToolbarProps {
  pagination?: React.ReactNode;
}

export function GicGenRecordTableToolbar({
  pagination,
}: GicGenRecordTableToolbarProps) {
  const [showCreateDialog, setShowCreateDialog] = useState<boolean>(false);
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="flex gap-2">
        <PermissionGuard
          requiredPermissions={[permissions.rcm.gicGenRecord.create]}
        >
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            onClick={() => setShowCreateDialog(true)}
          >
            <Plus size={16} />
            批量创建
          </Button>
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
      <CreateGicGenRecord
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
      />
    </div>
  );
}
