"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellInput,
  EditableCellUploader,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { Switch } from "@/components/ui/switch";
import { FileTypeAlias } from "@/components/uploader/types";
import { PresetLabelKey } from "@/features";
import type { PortalApp } from "@/features/portal-website-config";
import { permissions } from "@/lib/route";

import { portalAppEditSchema } from "./schema";
import { useEditPortalAppList } from "./use-edit-app";
const columnHelper = createColumnHelper<PortalApp>();
export const usePortalAppEditColumns = () => {
  const { handleUpdateField, canEdit, showAppInfo, showDeleteConfirmation } =
    useEditPortalAppList();

  return [
    columnHelper.accessor("name", {
      header: "APP 名称",
      maxSize: 480,
      meta: {
        fixed: "left",
        inlineEditing: true,
      },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={portalAppEditSchema.shape.name}
          table={table}
          updateField={handleUpdateField}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("icon", {
      header: "APP 图标",
      cell: ({ row, table }) => (
        // <EditableCellUploadWithResource
        //   allowedResourceTypes={["image", "gif"]}
        //   presetLabelKeys={[PresetLabelKey.PORTAL_APP_ICON]}
        //   syncResource
        //   columnId="icon"
        //   editorProps={{
        //     accept: "image/*",
        //     defaultFiles: getValue() ? [getValue()] : [],
        //     multiple: false,
        //     maxFiles: 1,
        //     dir: uploadPaths.portalWebsiteConfig.app.icon,
        //   }}
        //   rowIndex={row.index}
        //   schema={portalAppEditSchema.shape.icon}
        //   table={table}
        //   updateField={handleUpdateField}
        //   uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
        //   uploadItemClassName="w-11 h-11 rounded border-0"
        //   uploadItemPreviewClassName="rounded"
        //   iconClassName="size-3"
        //   overlayClassName="rounded"
        // />
        <EditableCellUploader
          columnId="icon"
          rowIndex={row.index}
          schema={portalAppEditSchema.shape.icon}
          table={table}
          updateField={handleUpdateField}
          editorProps={{
            accept: [FileTypeAlias.IMAGE],
            upload: {
              uploadDir: uploadPaths.portalWebsiteConfig.app.icon,
            },
            enableResourcePicker: true,
            resourcePickerConfig: {
              allowedTypes: ["image", "gif"],
              presetLabelKeys: [PresetLabelKey.PORTAL_APP_ICON]
            },
            syncResource: true,
          }}
          value={row.original.icon}
        />
      ),
    }),
    columnHelper.accessor("appId", {
      header: "APP ID",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="appId"
          rowIndex={row.index}
          schema={portalAppEditSchema.shape.appId}
          table={table}
          updateField={handleUpdateField}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("notes", {
      header: "备注",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="notes"
          rowIndex={row.index}
          schema={portalAppEditSchema.shape.notes}
          table={table}
          updateField={handleUpdateField}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("runParams", {
      header: "APP Run Params",
      maxSize: 480,
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="runParams"
          rowIndex={row.index}
          schema={portalAppEditSchema.shape.runParams}
          table={table}
          updateField={handleUpdateField}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("appPermId", {
      header: "APP Permission ID",
      meta: { inlineEditing: true },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="appPermId"
          rowIndex={row.index}
          schema={portalAppEditSchema.shape.appPermId}
          table={table}
          updateField={handleUpdateField}
          value={cell.getValue()}
          editorProps={{
            classNames: {
              input: "field-sizing-content",
            },
          }}
        />
      ),
    }),
    columnHelper.accessor("showInList", {
      header: "上架",
      cell: ({ row }) => (
        <Switch
          checked={!!row.original.showInList}
          onCheckedChange={() => {
            showAppInfo(row.original);
          }}
          disabled={!canEdit}
          className="data-[state=checked]:bg-primary/10 data-[state=checked]:border-primary data-[state=unchecked]:border-foreground/40 [&>span]:data-[state=checked]:bg-primary! [&>span]:data-[state=unchecked]:bg-foreground/40! data-[state=unchecked]:bg-foreground/10 cursor-pointer p-1 [&>span]:size-3"
        />
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<PortalApp>[] = [
          {
            type: "button",
            label: "删除",
            icon: Trash2,
            permissions: [permissions.portalWebsiteConfig.delete],
            handler: () => {
              showDeleteConfirmation(row.original.appId);
            },
            className: "text-error hover:text-error",
          },
        ];
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
