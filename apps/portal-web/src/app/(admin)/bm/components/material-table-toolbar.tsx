"use client";

import { type Table } from "@tanstack/react-table";
import { Plus, Upload, Store } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { SupplierManageDialog } from "@/app/(admin)/bm/components/supplier";
import { useMaterial } from "@/app/(admin)/bm/context";
import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { type Material } from "@/features/material";
import { permissions } from "@/lib/route";

import { MaterialImportDialog } from "./material-import-dialog";
import { MaterialTab } from "./material-tab";

interface MaterialTableToolbarProps {
  table?: Table<Material>;
  pagination?: React.ReactNode;
  basePath: string;
  showActions?: boolean;
}

export function MaterialTableToolbar({
  pagination,
  basePath,
  showActions = true,
}: MaterialTableToolbarProps) {
  const router = useRouter();
  const [showSupplierDialog, setShowSupplierDialog] = useState(false);
  const { setCreateDialogOpen, setImportDialogOpen } = useMaterial();

  const showImportModal = () => {
    setImportDialogOpen(true);
  };
  const handleSupplierDialogChange = (open: boolean) => {
    setShowSupplierDialog(open);
    if (!open) {
      // 弹窗关闭时刷新页面数据，更新 supplierOptions
      router.refresh();
    }
  };

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      {showActions && (
        <div className="flex justify-start gap-3 p-4">
          <PermissionGuard
            requiredPermissions={[permissions.bm.material.create]}
          >
            <ResponsiveButton
              icon={Plus}
              label="新建物料"
              className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
              onClick={() => setCreateDialogOpen(true)}
              variant="outline"
            />
          </PermissionGuard>
          <PermissionGuard
            requiredPermissions={[permissions.bm.material.create]}
          >
            <ResponsiveButton
              icon={Upload}
              label="导入物料"
              className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
              onClick={showImportModal}
              variant="outline"
            />
          </PermissionGuard>
          <PermissionGuard
            requiredPermissions={[permissions.bm.supplier.manage]}
          >
            <ResponsiveButton
              icon={Store}
              label="供应商管理"
              className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
              onClick={() => {
                setShowSupplierDialog(true);
              }}
              variant="outline"
            />
          </PermissionGuard>
          <div className="ml-auto">{pagination}</div>
        </div>
      )}

      {!showActions && (
        <div className="flex justify-end gap-3 p-4">
          <div className="ml-auto">{pagination}</div>
        </div>
      )}

      <MaterialTab basePath={basePath} />

      {showActions && (
        <>
          <SupplierManageDialog
            open={showSupplierDialog}
            onOpenChange={handleSupplierDialogChange}
          />
          <MaterialImportDialog />
        </>
      )}
    </div>
  );
}
