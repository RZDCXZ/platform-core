"use client";

import { type Table } from "@tanstack/react-table";
import { Plus, Upload, Store } from "lucide-react";
import { useState } from "react";

import { SupplierManageDialog } from "@/app/(admin)/bm/components/supplier";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Material } from "@/features/material";
import { permissions } from "@/lib/route";

import { MaterialTab } from "./material-tab";

interface MaterialTableToolbarProps {
  table?: Table<Material>;
  pagination?: React.ReactNode;
}

export function MaterialTableToolbar({
  pagination,
}: MaterialTableToolbarProps) {
  const [showSupplierDialog, setShowSupplierDialog] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      <div className="flex justify-start gap-3 p-4">
        <PermissionGuard requiredPermissions={[permissions.bm.material.create]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {}}
            variant="outline"
          >
            <Plus size={16} />
            新建物料
          </Button>
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.bm.material.create]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {}}
            variant="outline"
          >
            <Upload size={16} />
            导入物料
          </Button>
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.bm.material.view]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowSupplierDialog(true);
            }}
            variant="outline"
          >
            <Store size={16} />
            供应商管理
          </Button>
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>

      <MaterialTab />

      <SupplierManageDialog
        open={showSupplierDialog}
        onOpenChange={setShowSupplierDialog}
      />
    </div>
  );
}
