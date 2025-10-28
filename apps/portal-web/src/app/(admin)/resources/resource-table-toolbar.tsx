"use client";

import { type Table } from "@tanstack/react-table";
import { Plus, Grid3x3, Menu, Upload } from "lucide-react";
import Link from "next/link";
import { useSearchParams, useRouter, usePathname } from "next/navigation";

import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type Resource } from "@/features/resource";
import { permissions, routes } from "@/lib/route";

import { useResource } from "./use-resource";

interface ResourceTopicTableToolbarProps {
  table?: Table<Resource>;
  pagination?: React.ReactNode;
  labelId?: string;
}

export function ResourceTableToolbar({
  pagination,
  labelId,
}: ResourceTopicTableToolbarProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { setShowCreateModal } = useResource();
  const activeTab = searchParams?.get("view") || "grid";

  const onTabChange = (tab: string) => {
    const params = new URLSearchParams(searchParams || "");
    params.set("view", tab);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="bg-card border-border-table flex flex-none justify-start border-b-[0.5px] p-4">
      <div className="inline-flex items-center gap-3">
        <div className="w-22 bg-muted flex h-8 rounded-lg p-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className={`cursor-pointer rounded-lg px-3 py-1 ${activeTab === "grid" ? "bg-card shadow-sm" : ""}`}
                onClick={() => onTabChange("grid")}
              >
                <Grid3x3 size={16} />
              </div>
            </TooltipTrigger>
            <TooltipContent>按图标</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className={`cursor-pointer rounded-lg px-3 py-1 ${activeTab === "list" ? "bg-card shadow-sm" : ""}`}
                onClick={() => onTabChange("list")}
              >
                <Menu size={16} />
              </div>
            </TooltipTrigger>
            <TooltipContent>按列表</TooltipContent>
          </Tooltip>
        </div>

        <PermissionGuard requiredPermissions={[permissions.resource.create]}>
          <Button
            className="py-1.5! h-8 gap-1.5 rounded-lg bg-transparent text-xs leading-[18px]"
            variant="outline"
            size="sm"
            onClick={() => {
              setShowCreateModal(true);
            }}
          >
            <Plus size={16} />
            新建资源
          </Button>
        </PermissionGuard>
        <PermissionGuard
          requiredPermissions={
            routes.apps.resource.bulkCreateResource.permissions
          }
        >
          <Link
            aria-label="Create resource link"
            href={
              labelId
                ? `${routes.apps.resourceLabels.bulkCreateResource.path(labelId)}`
                : routes.apps.resource.bulkCreateResource.path
            }
          >
            <Button
              className="py-1.5! leading-[18px]hidden h-8 gap-1.5 rounded-lg bg-transparent text-xs md:flex"
              variant="outline"
              size="sm"
            >
              <Upload size={16} />
              批量新建
            </Button>
          </Link>
        </PermissionGuard>
      </div>
      <div className="ml-auto">{pagination}</div>
    </div>
  );
}
