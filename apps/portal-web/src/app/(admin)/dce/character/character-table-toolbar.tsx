"use client";

import { type Table } from "@tanstack/react-table";
import { Plus, Repeat, Tag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { LabelManageDialog } from "@/app/(admin)/dce/components/label";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Character } from "@/features/character";
import { permissions } from "@/lib/route";

import { CharacterSwitchTunedLLM } from "./character-switch-tunedllm";
import { CharacterSwitchVoice } from "./character-switch-voice.tsx";
import { CharacterTab } from "./character-tab";
import { CreateCharacterModal } from "./create-character";
interface CharacterTableToolbarProps {
  table?: Table<Character>;
  pagination?: React.ReactNode;
}

export function CharacterTableToolbar({
  pagination,
}: CharacterTableToolbarProps) {
  const router = useRouter();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showLabelDialog, setShowLabelDialog] = useState(false);
  const [showSwitchModelDrawer, setShowSwitchModelDrawer] = useState(false);
  const [showSwitchVoiceDrawer, setShowSwitchVoiceDrawer] = useState(false);

  const handleLabelDialogChange = (open: boolean) => {
    setShowLabelDialog(open);
    if (!open) {
      router.refresh();
    }
  };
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
            新增角色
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
              setShowSwitchModelDrawer(true);
            }}
            variant="outline"
          >
            <Repeat size={16} />
            切换模型
          </Button>
        </PermissionGuard>
        <PermissionGuard requiredPermissions={[permissions.dce.switch]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowSwitchVoiceDrawer(true);
            }}
            variant="outline"
          >
            <Repeat size={16} />
            切换声音
          </Button>
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>

      <CharacterTab />

      <CreateCharacterModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />

      <LabelManageDialog
        open={showLabelDialog}
        onOpenChange={handleLabelDialogChange}
      />

      <CharacterSwitchTunedLLM
        open={showSwitchModelDrawer}
        onOpenChange={setShowSwitchModelDrawer}
      />

      <CharacterSwitchVoice
        open={showSwitchVoiceDrawer}
        onOpenChange={setShowSwitchVoiceDrawer}
      />
    </div>
  );
}
