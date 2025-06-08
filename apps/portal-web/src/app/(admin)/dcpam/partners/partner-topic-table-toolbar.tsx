"use client";

import { type Table } from "@tanstack/react-table";

import { PermissionGuard } from "@/components/permission-guard";
import { type Partner } from "@/features/partner";
import { permissions } from "@/lib/route";

interface PartnerTopicTableToolbarProps {
  table?: Table<Partner>;
  pagination?: React.ReactNode;
}

export function PartnerTopicTableToolbar({
  pagination,
}: PartnerTopicTableToolbarProps) {
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <PermissionGuard requiredPermissions={[permissions.dce.create]}>
        <div className="ml-auto">{pagination}</div>
      </PermissionGuard>
    </div>
  );
}
