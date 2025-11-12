"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Product } from "@/features/product";
import { permissions } from "@/lib/route";

import { CreateProductModal } from "./create-product";

interface ProductTopicTableToolbarProps {
  table?: Table<Product>;
  pagination?: React.ReactNode;
}

export function ProductTopicTableToolbar({
  pagination,
}: ProductTopicTableToolbarProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <>
      <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
        <PermissionGuard requiredPermissions={[permissions.dsppm.create]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => setShowCreateModal(true)}
            variant="outline"
          >
            <Plus size={16} />
            新增产品
          </Button>
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>

      <CreateProductModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </>
  );
}
