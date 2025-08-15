import { Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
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
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            onClick={() => setCreateDialogOpen(true)}
          >
            <Plus size={16} />
            创建生产计划
          </Button>
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>
    </div>
  );
}
