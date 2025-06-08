"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Product } from "@/features/product";
import { permissions } from "@/lib/route";

import { useProduct } from "./use-product";

interface ProductTopicTableToolbarProps {
  table?: Table<Product>;
  pagination?: React.ReactNode;
}

export function ProductTopicTableToolbar({
  pagination,
}: ProductTopicTableToolbarProps) {
  const { setShowCreateModal } = useProduct();

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <PermissionGuard requiredPermissions={[permissions.dce.create]}>
        <Button
          className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
          onClick={() => {
            setShowCreateModal(true);
          }}
          variant="outline"
        >
          <Plus size={16} />
          新增产品
        </Button>
        <div className="ml-auto">{pagination}</div>
      </PermissionGuard>
    </div>
  );
}
