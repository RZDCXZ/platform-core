"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import type { UserFigurineToken } from "@/features/user-figurine-tokens";
import { permissions } from "@/lib/route";

import { CreateUftDialog } from "./create-uft-dialog";

import type { Table } from "@tanstack/react-table";

interface UftTableToolbarProps {
  table?: Table<UserFigurineToken>;
  pagination?: React.ReactNode;
}

export function UftTableToolbar({ pagination }: UftTableToolbarProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  return (
    <>
      <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
        <div className="inline-flex items-center gap-3">
          <PermissionGuard requiredPermissions={[permissions.um.uft.create]}>
            <ResponsiveButton
              icon={Plus}
              label="创建 UFT"
              className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              size="sm"
              onClick={() => setShowCreateDialog(true)}
            />
          </PermissionGuard>
        </div>
        {pagination}
      </div>

      <CreateUftDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />
    </>
  );
}
