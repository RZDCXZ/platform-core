"use client";

import { type Table } from "@tanstack/react-table";
import { Plus, Repeat, Tag } from "lucide-react";
import { useState } from "react";

import { LabelManageDialog } from "@/app/(admin)/dce/components/label";
import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { type ChatTopic } from "@/features/chat-topics";
import { permissions } from "@/lib/route";

import { ChatTopicSwitchTunedLLM } from "./chat-topic-switch-tunedllm";
import { ChatTopicTab } from "./chat-topic-tab";
import { CreateChatTopicModal } from "./create-chat-topic";

interface ChatTopicTableToolbarProps {
  table?: Table<ChatTopic>;
  pagination?: React.ReactNode;
}

export function ChatTopicTableToolbar({
  pagination,
}: ChatTopicTableToolbarProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showLabelDialog, setShowLabelDialog] = useState(false);
  const [showSwitchDrawer, setShowSwitchDrawer] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      <div className="flex justify-start gap-3 p-4">
        <PermissionGuard requiredPermissions={[permissions.dce.create]}>
          <ResponsiveButton
            icon={Plus}
            label="新增聊天主题"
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
              setShowSwitchDrawer(true);
            }}
            variant="outline"
          />
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>

      <ChatTopicTab />

      <CreateChatTopicModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />

      <LabelManageDialog
        open={showLabelDialog}
        onOpenChange={setShowLabelDialog}
      />

      <ChatTopicSwitchTunedLLM
        open={showSwitchDrawer}
        onOpenChange={setShowSwitchDrawer}
      />
    </div>
  );
}
