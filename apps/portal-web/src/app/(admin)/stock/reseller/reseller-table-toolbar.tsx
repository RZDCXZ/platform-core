"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Reseller } from "@/features/reseller";
import { permissions } from "@/lib/route";

import { CreateResellerModal } from "./create-reseller-modal";
import { useReseller } from "./use-reseller";

interface ResellerTopicTableToolbarProps {
  table?: Table<Reseller>;
  pagination?: React.ReactNode;
}

export function ResellerTableToolbar({
  pagination,
}: ResellerTopicTableToolbarProps) {
  const { bu } = useReseller();
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <PermissionGuard requiredPermissions={[permissions.reseller.create]}>
        <div className="inline-flex items-center gap-3">
          <Button
            className="hidden md:flex"
            variant="outline"
            size="sm"
            onClick={() => setShowCreateModal(true)}
          >
            <Plus size={16} />
            新建经销商
          </Button>
        </div>
      </PermissionGuard>
      <div className="ml-auto">{pagination}</div>

      <CreateResellerModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        bu={bu}
      />
    </div>
  );
}
