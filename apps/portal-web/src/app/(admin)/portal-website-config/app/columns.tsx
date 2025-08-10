"use client";

import { Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellInput,
  type UpdateFieldDto,
} from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import type { PortalApp } from "@/features/portal-website-config";
import { PresetLabelKey } from "@/features/resource-label";
import { permissions } from "@/lib/route";

import { portalAppEditSchema } from "./schema";

const columnHelper = createColumnHelper<PortalApp>();
export const getPortalAppEditColumns = ({
  handleUpdate,
  onDelete,
  handleShowInList,
  canEdit,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  handleShowInList: (app: PortalApp) => void;
  canEdit?: boolean;
}) => [
  columnHelper.accessor("name", {
    header: "APP 名称",
    meta: {
      fixed: "left",
    },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={portalAppEditSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("icon", {
    header: "APP 图标",
    cell: ({ row, getValue, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image", "gif"]}
        presetLabelKeys={[PresetLabelKey.PORTAL_APP_ICON]}
        syncResource
        columnId="icon"
        editorProps={{
          accept: "image/*",
          defaultFiles: getValue() ? [getValue()] : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/settings",
        }}
        rowIndex={row.index}
        schema={portalAppEditSchema.shape.icon}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
        uploadItemClassName="w-11 h-11 rounded border-0"
        uploadItemPreviewClassName="rounded"
        iconClassName="size-3"
        overlayClassName="rounded"
      />
    ),
  }),
  columnHelper.accessor("appId", {
    header: "APP ID",
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="appId"
        rowIndex={row.index}
        schema={portalAppEditSchema.shape.appId}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("notes", {
    header: "备注",
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="notes"
        rowIndex={row.index}
        schema={portalAppEditSchema.shape.notes}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("runParams", {
    header: "APP Run Params",
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="runParams"
        rowIndex={row.index}
        schema={portalAppEditSchema.shape.runParams}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("appPermId", {
    header: "APP Permission ID",
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="appPermId"
        rowIndex={row.index}
        schema={portalAppEditSchema.shape.appPermId}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("showInList", {
    header: "上架",
    size: 64,
    cell: ({ row }) => (
      <Switch
        checked={!!row.original.showInList}
        onCheckedChange={() => {
          handleShowInList(row.original);
        }}
        disabled={!canEdit}
        className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
      />
    ),
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
    size: 64,
    meta: {
      fixed: "right",
    },
    cell: ({ row }) => (
      <PortalAppEditTableAction id={row.original.appId} onDelete={onDelete} />
    ),
  }),
];

function PortalAppEditTableAction({
  onDelete,
  id,
}: {
  onDelete: (id: string) => void;
  id: string;
}) {
  return (
    <div className="inline-flex w-fit space-x-2">
      <PermissionGuard
        requiredPermissions={[permissions.portalWebsiteConfig.delete]}
      >
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              aria-label="Dummy delete partner"
              className="text-error/70! hover:bg-error/20!"
              variant="ghost"
              data-cy="partner-delete-button"
              onClick={(event) => {
                event.stopPropagation();
                onDelete(id);
              }}
            >
              <Trash2 size={16} />
            </Button>
          </TooltipTrigger>
          <TooltipContent>删除</TooltipContent>
        </Tooltip>
      </PermissionGuard>
    </div>
  );
}
