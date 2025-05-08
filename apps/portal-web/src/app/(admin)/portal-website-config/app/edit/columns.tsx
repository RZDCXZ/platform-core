"use client";

import { Button } from "@repo/ui/button";
import type { UpdateFieldDto } from "@repo/ui/data-table";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellSelect,
} from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import { PermissionGuard } from "@/components/permission-guard";
import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import type { PortalApp } from "@/features/portal-website-config";
import { permissions } from "@/lib/route";

import { portalAppEditSchema } from "./schema";

const columnHelper = createColumnHelper<PortalApp>();
export const getPortalAppEditColumns = ({
  handleUpdate,
  onDelete,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
}) => {
  return [
    columnHelper.accessor("icon", {
      header: "APP 图标",
      cell: ({ row, getValue, table }) => (
        <EditableCellUploadWithResource
          allowedResourceTypes={["image/"]}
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
        <EditableCellSelect
          columnId="showInList"
          editorProps={{
            options: [
              { label: "是", value: "true" },
              { label: "否", value: "false" },
            ],
            className: "w-full !w-[100px]",
          }}
          rowIndex={row.index}
          schema={portalAppEditSchema.shape.showInList}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue() ? "true" : "false"}
          valueTransForm={(v) => v === "true"}
          valueTransformForTable={(v) => v === "true"}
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
};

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
        <Button
          aria-label="Dummy delete partner"
          className="!text-error/70 hover:!bg-error/20"
          color="ghost"
          data-cy="partner-delete-button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(id);
          }}
          shape="square"
          size="sm"
        >
          <Trash size={16} />
        </Button>
      </PermissionGuard>
    </div>
  );
}
