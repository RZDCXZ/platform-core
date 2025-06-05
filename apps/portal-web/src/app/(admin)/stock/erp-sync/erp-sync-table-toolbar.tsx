"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type SyncSource } from "@/features/erp-sync";
import { routes } from "@/lib/route";

import { useErpSync } from "./use-erp-sync";

interface ErpSyncTableToolbarProps {
  table?: Table<SyncSource>;
  pagination?: React.ReactNode;
}

export function ErpSyncTableToolbar({ pagination }: ErpSyncTableToolbarProps) {
  const { showModal } = useErpSync();
  return (
    <div className="bg-card border-border flex flex-none justify-start border-b p-4">
      <PermissionGuard
        requiredPermissions={routes.apps.stock.erpSync.create.permissions}
      >
        <div className="inline-flex items-center gap-3">
          <Button
            className="hidden rounded-lg border text-xs md:flex"
            variant="ghost"
            onClick={showModal}
            size="sm"
          >
            <Plus className="size-3.5" />
            新增 ERP 数据
          </Button>
        </div>
        <div className="ml-auto">{pagination}</div>
      </PermissionGuard>
    </div>
  );
}
