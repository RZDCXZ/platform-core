"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type SyncSource } from "@/features/erp-sync";
import { routes } from "@/lib/route";

interface ErpSyncTableToolbarProps {
  table?: Table<SyncSource>;
  pagination?: React.ReactNode;
  onShowModal?: () => void;
}

export function ErpSyncTableToolbar({
  pagination,
  onShowModal,
}: ErpSyncTableToolbarProps) {
  return (
    <div className="bg-card border-border flex flex-none justify-start border-b p-4">
      <PermissionGuard
        requiredPermissions={routes.apps.stock.erpSync.create.permissions}
      >
        <div className="inline-flex items-center gap-3">
          <Button
            className="hidden rounded-lg border text-xs md:flex"
            variant="ghost"
            onClick={onShowModal}
            size="sm"
          >
            <Plus className="size-3.5" />
            新增 ERP 数据
          </Button>
        </div>
      </PermissionGuard>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
