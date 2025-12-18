"use client";

import { type Table } from "@tanstack/react-table";
import { Upload } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { type LicenseImportRecord } from "@/features/license-import-records";
import { permissions } from "@/lib/route";

import { useLicense } from "./use-license";

interface LicenseTableToolbarProps {
  table?: Table<LicenseImportRecord>;
  pagination?: React.ReactNode;
}

export function LicenseTableToolbar({ pagination }: LicenseTableToolbarProps) {
  const { setFilePickerVisible } = useLicense();

  const showModal = () => {
    setFilePickerVisible(true);
  };
  return (
    <div className="bg-card border-border flex flex-none justify-start border-b p-4">
      <PermissionGuard requiredPermissions={[permissions.dlm.license.create]}>
        <div className="inline-flex items-center gap-3">
          <ResponsiveButton
            icon={Upload}
            label="导入入网许可"
            className="rounded-lg border text-xs"
            variant="ghost"
            onClick={showModal}
            size="sm"
          />
        </div>
      </PermissionGuard>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
