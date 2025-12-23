"use client";

import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { permissions } from "@/lib/route";

import { CreateLabelModal } from "./create-lable";
import { useLabel } from "./use-label";

interface LabelTableToolbarProps {
  onRefresh?: () => void;
}

export function LabelTableToolbar({ onRefresh }: LabelTableToolbarProps) {
  const { showCreateModal, setShowCreateModal } = useLabel();

  const handleCreateSuccess = () => {
    onRefresh?.();
  };

  return (
    <>
      <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
        <div className="flex justify-start gap-3 p-4">
          <PermissionGuard requiredPermissions={[permissions.dce.label.create]}>
            <Button
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              onClick={() => setShowCreateModal(true)}
              variant="outline"
            >
              <Plus size={16} />
              新增label
            </Button>
          </PermissionGuard>
        </div>
      </div>

      <CreateLabelModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
        onSuccess={handleCreateSuccess}
      />
    </>
  );
}
