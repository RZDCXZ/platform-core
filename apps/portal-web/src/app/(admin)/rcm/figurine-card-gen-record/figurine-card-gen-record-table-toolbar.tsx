"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { permissions } from "@/lib/route";

import { CreateFcGenRecord } from "./create-fc-gen-record";

export function FigurineCardGenRecordTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const [showCreateDialog, setShowCreateDialog] = useState<boolean>(false);
  return (
    <>
      <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
        <PermissionGuard
          requiredPermissions={[permissions.rcm.figurineCardGenRecord.create]}
        >
          <ResponsiveButton
            variant="outline"
            size="sm"
            icon={Plus}
            label="批量创建"
            onClick={() => setShowCreateDialog(true)}
          />
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>
      <CreateFcGenRecord
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
      />
    </>
  );
}
