"use client";

import type { ColumnDef } from "@/components/data-table";
import { FilePreview } from "@/components/file-preview";
import type { PortalApp } from "@/features/portal-website-config";

export const portalAppListColumns: ColumnDef<PortalApp>[] = [
  {
    accessorKey: "icon",
    header: "APP 图标",
    cell: ({ row }) => (
      <div className="min-w-[64px] shrink-0">
        <FilePreview file={row.original.icon} thumbnailClassName="w-16 h-16" />
      </div>
    ),
  },
  {
    accessorKey: "name",
    header: "APP 名称",
    cell: ({ row }) => <div data-cy="app-name">{row.original.name}</div>,
  },
  {
    accessorKey: "appId",
    header: "APP ID",
    cell: ({ row }) => <div data-cy="app-id">{row.original.appId}</div>,
  },
  {
    accessorKey: "notes",
    header: "备注",
  },
  {
    accessorKey: "runParams",
    header: "APP Run Params",
  },
  {
    accessorKey: "appPermId",
    header: "APP Permission ID",
  },
  {
    accessorKey: "showInList",
    header: "是否上线",
    cell: ({ row }) => (row.original.showInList ? "是" : "否"),
  },
];
