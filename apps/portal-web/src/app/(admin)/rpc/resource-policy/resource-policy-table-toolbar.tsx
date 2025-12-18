"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { type ResourcePolicy } from "@/features/resource-policy";
import { permissions } from "@/lib/route";

import { useResourcePolicy } from "./use-resource-policy";

interface ResourcePolicyTableToolbarProps {
  table?: Table<ResourcePolicy>;
  pagination?: React.ReactNode;
}

export function ResourcePolicyTableToolbar({
  pagination,
}: ResourcePolicyTableToolbarProps) {
  const { setShowCreateModal } = useResourcePolicy();
  return (
    <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
      <div className="inline-flex items-center gap-3">
        <PermissionGuard
          requiredPermissions={[permissions.rpc.resourcePolicy.create]}
        >
          <ResponsiveButton
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            size="sm"
            icon={Plus}
            label="新建资源访问策略"
            onClick={() => {
              setShowCreateModal(true);
            }}
          />
        </PermissionGuard>
      </div>
      {pagination}
    </div>
  );
}
