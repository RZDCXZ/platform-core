"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Podcast } from "@/features/podcast";
import { permissions } from "@/lib/route";

import { CreatePodcastModal } from "./create-podcast";
import { PodcastTab } from "./podcast-tab";

interface PodcastTableToolbarProps {
  table?: Table<Podcast>;
  pagination?: React.ReactNode;
}

export function PodcastTableToolbar({ pagination }: PodcastTableToolbarProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      <div className="flex justify-start p-4">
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
        <div className="ml-auto">{pagination}</div>
      </div>

      <PodcastTab />

      <CreatePodcastModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </div>
  );
}
