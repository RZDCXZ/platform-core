"use client";

import { type Table } from "@tanstack/react-table";
import { Plus, Tag, Repeat } from "lucide-react";
import React, { useState } from "react";

import { LabelManageDialog } from "@/app/(admin)/dce/components/label";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Podcast } from "@/features/podcast";
import { permissions } from "@/lib/route";

import { CreatePodcastModal } from "./create-podcast";
import { PodcastSwitchTunedLLMS } from "./podcast-switch-tunedllm";
import { PodcastTab } from "./podcast-tab";

interface PodcastTableToolbarProps {
  table?: Table<Podcast>;
  pagination?: React.ReactNode;
}

export function PodcastTableToolbar({ pagination }: PodcastTableToolbarProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showLabelDialog, setShowLabelDialog] = useState(false);
  const [showTunedLLMShelfDrawer, setShowTunedLLMShelfDrawer] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      <div className="flex justify-start gap-3 p-4">
        <PermissionGuard requiredPermissions={[permissions.dce.create]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowCreateModal(true);
            }}
            variant="outline"
          >
            <Plus size={16} />
            新增播客
          </Button>
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.dce.label.view]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowLabelDialog(true);
            }}
            variant="outline"
          >
            <Tag size={16} />
            管理label
          </Button>
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.dce.switch]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowTunedLLMShelfDrawer(true);
            }}
            variant="outline"
          >
            <Repeat size={16} />
            切换模型
          </Button>
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>

      <PodcastTab />

      <CreatePodcastModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />

      <LabelManageDialog
        open={showLabelDialog}
        onOpenChange={setShowLabelDialog}
      />

      <PodcastSwitchTunedLLMS
        open={showTunedLLMShelfDrawer}
        onOpenChange={setShowTunedLLMShelfDrawer}
      />
    </div>
  );
}
