"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

import { withKey } from "@/app/(admin)/mpm/utils";
import { PermissionGuard } from "@/components/permission-guard";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import { type Message } from "@/features/push/message";
import { permissions, routes } from "@/lib/route";

interface MessageTableToolbarProps {
  table?: Table<Message>;
  pagination?: React.ReactNode;
}

export function MessageTableToolbar({ pagination }: MessageTableToolbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const key = searchParams.get("key");

  const handleCreatePushMessage = () => {
    router.push(withKey(routes.apps.mpm.message.createAppPush.path, key));
  };

  const handleCreateInboxMessage = () => {
    router.push(withKey(routes.apps.mpm.message.createInbox.path, key));
  };

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="flex items-center gap-2">
        <PermissionGuard requiredPermissions={[permissions.mpm.message.create]}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <ResponsiveButton
                icon={Plus}
                label="新建消息"
                variant="outline"
                size="sm"
                className="h-8 text-xs"
              />
            </DropdownMenuTrigger>
            <DropdownMenuContent side="right" align="start">
              <DropdownMenuItem onClick={handleCreatePushMessage}>
                推送通知
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleCreateInboxMessage}>
                应用内消息
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
