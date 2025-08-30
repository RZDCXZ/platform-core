"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Voice } from "@/features/voice";
import { permissions } from "@/lib/route";

import { CreateVoiceModal } from "./create-voice";
import { VoiceTab } from "./voice-tab";

interface VoiceTableToolbarProps {
  table?: Table<Voice>;
  pagination?: React.ReactNode;
}

export function VoiceTableToolbar({ pagination }: VoiceTableToolbarProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      <div className="flex justify-start p-4">
        <PermissionGuard requiredPermissions={[permissions.dce.create]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            data-cy="voice-add"
            onClick={() => {
              setShowCreateModal(true);
            }}
            variant="outline"
          >
            <Plus size={16} />
            新增声音
          </Button>
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>

      <VoiceTab />

      <CreateVoiceModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </div>
  );
}
