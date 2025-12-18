import { Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { Product } from "@/features/product";
import { permissions } from "@/lib/route";

import { useProduction } from "./use-production";

interface ProductionTableToolbarProps {
  table?: Table<Product>;
  pagination?: React.ReactNode;
}

export function ProductionTableToolbar({
  pagination,
}: ProductionTableToolbarProps) {
  const { setCreateDialogOpen } = useProduction();

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      <div className="flex justify-start p-4">
        <PermissionGuard
          requiredPermissions={[permissions.dlm.production.create]}
        >
          <ResponsiveButton
            icon={Plus}
            label="创建生产计划"
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            onClick={() => setCreateDialogOpen(true)}
          />
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>
    </div>
  );
}
