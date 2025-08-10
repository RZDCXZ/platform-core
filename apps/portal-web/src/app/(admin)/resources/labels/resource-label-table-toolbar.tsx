"use client";

import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { useResourceLabel } from "./use-resource-label";

interface ResourceLabelTableToolbarProps {
  pagination?: React.ReactNode;
}

export function ResourceLabelTableToolbar({
  pagination,
}: ResourceLabelTableToolbarProps) {
  const { setShowCreateModal } = useResourceLabel();
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <PermissionGuard
        requiredPermissions={[permissions.resourceLabels.create]}
      >
        <Button
          className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
          onClick={() => {
            setShowCreateModal(true);
          }}
          variant="outline"
        >
          <Plus size={16} />
          新建标签
        </Button>
      </PermissionGuard>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
