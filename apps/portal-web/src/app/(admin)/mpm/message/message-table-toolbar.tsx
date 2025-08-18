"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Message } from "@/features/message";
import { permissions } from "@/lib/route";

interface MessageTableToolbarProps {
  table?: Table<Message>;
  pagination?: React.ReactNode;
}

export function MessageTableToolbar({ pagination }: MessageTableToolbarProps) {
  const handleCreateMessage = () => {
    // TODO: 实现新建消息功能
  };

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="flex items-center gap-2">
        <PermissionGuard requiredPermissions={[permissions.mpm.message.create]}>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs"
            onClick={handleCreateMessage}
          >
            <Plus size={16} />
            <span className="text-xs">新建消息</span>
          </Button>
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
