"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import React, { useState } from "react";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { type Album } from "@/features/album";
import { permissions } from "@/lib/route";

import { AlbumTab } from "./album-tab";
import { CreateAlbumModal } from "./create-album";

interface AlbumTableToolbarProps {
  table?: Table<Album>;
  pagination?: React.ReactNode;
}

export function AlbumTableToolbar({ pagination }: AlbumTableToolbarProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);

  return (
    <div className="bg-card border-border-table flex flex-none flex-col border-b-[0.5px]">
      <div className="flex justify-start gap-3 p-4">
        <PermissionGuard requiredPermissions={[permissions.dce.create]}>
          <ResponsiveButton
            icon={Plus}
            label="新增专辑"
            className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
            onClick={() => {
              setShowCreateModal(true);
            }}
            variant="outline"
          />
        </PermissionGuard>
        <div className="ml-auto">{pagination}</div>
      </div>
      <AlbumTab />

      <CreateAlbumModal
        open={showCreateModal}
        onOpenChange={setShowCreateModal}
      />
    </div>
  );
}
