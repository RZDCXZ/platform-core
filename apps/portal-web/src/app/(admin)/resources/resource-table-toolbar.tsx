"use client";

import { type Table } from "@tanstack/react-table";
import { Plus } from "lucide-react";
import Link from "next/link";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { type Resource } from "@/features/resource";
import { generateQueryString } from "@/helpers/search";
import { routes } from "@/lib/route";

import { useResource } from "./use-resource";

interface ResourceTopicTableToolbarProps {
  table?: Table<Resource>;
  pagination?: React.ReactNode;
}

export function ResourceTableToolbar({
  pagination,
}: ResourceTopicTableToolbarProps) {
  const { filterForm } = useResource();
  const labelIds = filterForm.getValues("labelIds") || [];
  const queryString = generateQueryString({ labelIds });
  const createUrl = `${routes.apps.resource.create.path}${queryString ? `?${queryString}` : ""}`;
  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <PermissionGuard
        requiredPermissions={routes.apps.resource.create.permissions}
      >
        <div className="inline-flex items-center gap-3">
          <Link aria-label="Create resource link" href={createUrl}>
            <Button className="hidden md:flex" variant="outline" size="sm">
              <Plus size={16} />
              新建资源
            </Button>
          </Link>
        </div>
      </PermissionGuard>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
