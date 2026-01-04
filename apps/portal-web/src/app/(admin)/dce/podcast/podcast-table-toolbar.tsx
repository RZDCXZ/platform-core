"use client";

import { type Table } from "@tanstack/react-table";
import { Plus, Tag, Repeat } from "lucide-react";
import React, { useState } from "react";

import { LabelManageDialog } from "@/app/(admin)/dce/components/label";
import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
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
          <ResponsiveButton
            icon={Plus}
            label="新增播客"
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowCreateModal(true);
            }}
            variant="outline"
          />
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.dce.label.view]}>
          <ResponsiveButton
            icon={Tag}
            label="管理label"
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowLabelDialog(true);
            }}
            variant="outline"
          />
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.dce.switch]}>
          <ResponsiveButton
            icon={Repeat}
            label="切换模型"
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowTunedLLMShelfDrawer(true);
            }}
            variant="outline"
          />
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
