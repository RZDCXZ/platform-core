"use client";

import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { permissions } from "@/lib/route";

import { CreateAchievementModal } from "./create-achievement";

export function AchievementConfigTableToolbar({
  pagination,
}: {
  pagination?: React.ReactNode;
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <>
      <div className="bg-card border-border-table flex items-center justify-between border-b-[0.5px] p-4">
        <div className="inline-flex items-center gap-3">
          <PermissionGuard
            requiredPermissions={[permissions.ach.config.create]}
          >
            <ResponsiveButton
              className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              size="sm"
              onClick={() => {
                setShowCreateModal(true);
              }}
              icon={Plus}
              label="创建成就"
            />
          </PermissionGuard>
        </div>
        {pagination}
      </div>

      <CreateAchievementModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </>
  );
}
