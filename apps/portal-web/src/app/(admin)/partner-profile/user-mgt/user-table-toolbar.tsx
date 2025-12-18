"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import { ResponsiveButton } from "@/components/ui/responsive-button";
import type { User } from "@/features/user";
import { routes } from "@/lib/route";

import { usePartnerProfile } from "./use-partner-profile";

interface UserTableToolbarProps {
  table?: Table<User>;
  pagination?: React.ReactNode;
}

export function UserTableToolbar({ pagination }: UserTableToolbarProps) {
  const { selectedNamespace } = usePartnerProfile();

  return (
    <div className="bg-card border-border h-13 flex flex-none items-center justify-between border-b px-4">
      <div className="inline-flex items-center gap-3">
        <h2 className="text-foreground/80 truncate text-lg font-medium">
          {selectedNamespace?.name}
        </h2>
        <PermissionGuard
          requiredPermissions={
            routes.apps.partnerProfile.user.create.permissions
          }
        >
          <Link
            aria-label="Create partner link"
            href={`${routes.apps.partnerProfile.user.create.path}?ns=${selectedNamespace?.ns}`}
          >
            <ResponsiveButton
              icon={Plus}
              label="新增用户"
              className="py-1.5! h-8 rounded-lg bg-transparent text-xs leading-[18px]"
              variant="outline"
              data-cy="create-user"
              size="sm"
            />
          </Link>
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
