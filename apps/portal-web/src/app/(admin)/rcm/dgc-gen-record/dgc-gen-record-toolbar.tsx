"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { permissions } from "@/lib/route";

import { CreateDgcGenRecord } from "./create-dgc-gen-record";

interface DgcGenRecordTableToolbarProps {
  pagination?: React.ReactNode;
}

export function DgcGenRecordTableToolbar({
  pagination,
}: DgcGenRecordTableToolbarProps) {
  const [showCreateDialog, setShowCreateDialog] = useState<boolean>(false);
  return (
    <>
      <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
        <div className="flex gap-2">
          <PermissionGuard
            requiredPermissions={[permissions.rcm.dgcGenRecord.create]}
          >
            <ResponsiveButton
              className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              icon={Plus}
              label="批量创建"
              onClick={() => setShowCreateDialog(true)}
            />
          </PermissionGuard>
        </div>
        <div className="ml-auto">{pagination}</div>
      </div>
      <CreateDgcGenRecord
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
      />
    </>
  );
}
