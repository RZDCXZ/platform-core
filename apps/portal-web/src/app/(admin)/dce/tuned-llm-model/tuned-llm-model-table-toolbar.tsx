"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { permissions } from "@/lib/route";

import { CreateTunedLlmModelDialog } from "./create-tuned-llm-model-dialog";

export function TunedLlmModelTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  return (
    <>
      <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
        <PermissionGuard requiredPermissions={[permissions.dce.create]}>
          <ResponsiveButton
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            size="sm"
            onClick={() => setShowCreateDialog(true)}
            icon={Plus}
            label="创建预训练大模型"
          />
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>

      <CreateTunedLlmModelDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />
    </>
  );
}
