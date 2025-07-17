"use client";

import { Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellInput,
  EditableCellCombobox,
  type UpdateFieldDto,
} from "@/components/data-table";
import { PermissionGuard } from "@/components/permission-guard";
import { Button } from "@/components/ui/button";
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
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
}) => [
  columnHelper.accessor("icon", {
    header: "APP 图标",
    cell: ({ row, getValue, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        presetLabelKeys={[PresetLabelKey.PORTAL_APP_ICON]}
        syncResource
        columnId="icon"
        editorProps={{
          defaultFiles: getValue() ? [getValue()] : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/settings",
        }}
        rowIndex={row.index}
        schema={portalAppEditSchema.shape.icon}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-19 h-19 bg-[#1E23281A] border-0"
        uploadItemClassName="w-19 h-19 border-0"
      />
    ),
  }),
  columnHelper.accessor("name", {
    header: "APP 名称",
    size: 260,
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
  columnHelper.accessor("appId", {
    header: "APP ID",
    size: 400,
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
    size: 300,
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
    size: 300,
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
    size: 150,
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
    header: "是否上线",
    size: 100,
    cell: ({ cell, row, table }) => (
      <EditableCellCombobox
        columnId="showInList"
        editorProps={{
          options: [
            { label: "是", value: "true" },
            { label: "否", value: "false" },
          ],
        }}
        rowIndex={row.index}
        schema={portalAppEditSchema.shape.showInList}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue() ? "true" : "false"}
        valueTransForm={(v: unknown) => (v as string) === "true"}
        valueTransformForTable={(v: unknown) => v as boolean}
      />
    ),
  }),
  columnHelper.display({
    id: "actions",
    header: "操作",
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
