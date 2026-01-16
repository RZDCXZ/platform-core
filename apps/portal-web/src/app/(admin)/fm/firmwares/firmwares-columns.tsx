import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { ymdhms } from "@repo/ts-utils/time";
import { createColumnHelper } from "@tanstack/react-table";
import { Eye, Trash2 } from "lucide-react";
import { useCallback, useMemo } from "react";

import {
  EditableCellInput,
  EditableCellUploader,
  TableAction,
  TableActions,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { UploadFileInfo } from "@/components/uploader";
import { Md5Result } from "@/components/uploader/utils";
import { Firmware, UpdateFirmwareDto } from "@/features/firmware";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteFirmwareAction, updateFirmwareAction } from "./action";
import { editFirmwareSchema } from "./schema";
import { useFirmwares } from "./use-firmwares";

const columnHelper = createColumnHelper<Firmware>();

export const useFirmwareColumns = () => {
  const toaster = useToast();
  const { confirm } = useConfirmDialog();

  const { setCurrentFirmware, setOpenDrawer } = useFirmwares();
  const { hasPermission: canDelete } = usePermission({
    requiredPermissions: [permissions.fm.firmwares.delete],
  });

  const handleUpdate = useCallback(
    async (
      id: string,
      columnId: string,
      value: unknown,
      fileInfo?: UploadFileInfo,
    ) => {
      try {
        const dto: UpdateFirmwareDto = { [columnId]: value };
        // 识别并添加md5信息
        if (fileInfo && fileInfo.metadata && fileInfo.metadata.md5) {
          const md5Obj = fileInfo.metadata.md5 as Md5Result;
          const { md5 } = md5Obj;

          if (columnId === "imageUrl") {
            dto.imageMD5 = md5;
          }
          if (columnId === "dataFileUrl") {
            dto.dataFileMD5 = md5;
          }
        }

        const res = await callActionWithIntercept(
          () => updateFirmwareAction(id, dto),
          { toast: toaster },
        );
        if (!res) return;
        if (res.success) {
          toaster.success("固件更新成功");
        } else if (res.errors) {
          const errorMessages = Object.values(res.errors);
          const errorMessage = errorMessages[0] || "固件更新失败";
          toaster.error(errorMessage);
        } else {
          toaster.error("固件更新失败");
        }
      } catch {
        toaster.error("更新失败, 请重试");
      }
    },
    [toaster],
  );

  const handleDelete = useCallback(
    async (toDelete: Firmware) => {
      try {
        await confirm({
          title: "确认删除",
          description: (
            <div>
              您即将删除仓库 <b>{toDelete.depot}</b> 版本{" "}
              <b>{toDelete.version}</b> 的固件。您确定要继续吗？
            </div>
          ),
          onConfirm: async () => {
            const res = await callActionWithIntercept(
              () => deleteFirmwareAction(toDelete.id),
              { toast: toaster },
            );

            if (!res) return;
            if (res.success) {
              toaster.success("固件删除成功");
            } else {
              toaster.error(res.message || "固件删除失败");
            }
          },
        });
      } catch {
        toaster.error("删除失败, 请重试");
      }
    },
    [toaster, confirm],
  );

  const columns = useMemo(
    () => [
      columnHelper.accessor("depot", {
        id: "depot",
        header: "仓库",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="depot"
            rowIndex={row.index}
            table={table}
            schema={editFirmwareSchema.shape.depot}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={cell.getValue()}
            maxWidth={144}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),
      columnHelper.accessor("version", {
        id: "version",
        header: "版本",
        meta: { inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="version"
            rowIndex={row.index}
            table={table}
            schema={editFirmwareSchema.shape.version}
            updateField={({ columnId, value }) =>
              handleUpdate(row.original.id, columnId, value)
            }
            value={cell.getValue()}
            maxWidth={144}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),
      columnHelper.accessor("imageUrl", {
        id: "imageUrl",
        header: "镜像",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellUploader
            columnId="imageUrl"
            key={row.original.id}
            rowIndex={row.index}
            schema={editFirmwareSchema.shape.imageUrl}
            table={table}
            updateField={({ columnId, value, data }) =>
              handleUpdate(
                row.original.id,
                columnId,
                value,
                data as UploadFileInfo,
              )
            }
            editorProps={{
              upload: {
                uploadDir: uploadPaths.firmware.image,
              },
              enableHash: true,
              layout: { enableUrlSelector: false, enableDelete: false },
            }}
            value={row.original.imageUrl}
          />
        ),
      }),
      columnHelper.accessor("dataFileUrl", {
        id: "dataFileUrl",
        header: "数据",
        meta: { inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellUploader
            columnId="dataFileUrl"
            key={row.original.id}
            rowIndex={row.index}
            schema={editFirmwareSchema.shape.dataFileUrl}
            table={table}
            updateField={({ columnId, value, data }) =>
              handleUpdate(
                row.original.id,
                columnId,
                value,
                data as UploadFileInfo,
              )
            }
            editorProps={{
              upload: {
                uploadDir: uploadPaths.firmware.data,
              },
              enableHash: true,
              layout: { enableUrlSelector: false, enableDelete: false },
            }}
            value={row.original.dataFileUrl}
          />
        ),
      }),
      columnHelper.display({
        id: "drawer-actions",
        header: "数据扩展",
        cell: ({ row }) => {
          const actions: TableAction<Firmware>[] = [
            {
              type: "button",
              label: "查看",
              icon: Eye,
              permissions: [permissions.fm.firmwares.view],
              handler: (firmware: Firmware) => {
                setCurrentFirmware(firmware);
                setOpenDrawer(true);
              },
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
      columnHelper.accessor("createAt", {
        header: "创建时间",
        enableSorting: true,
        cell: ({ row }) =>
          row.original?.createAt ? ymdhms(row.original.createAt) : "--",
      }),
      // 操作列
      ...(canDelete
        ? [
            columnHelper.display({
              id: "actions",
              header: "操作",
              meta: {
                fixed: "right",
              },
              cell: ({ row }) => {
                const actions: TableAction<Firmware>[] = [
                  {
                    type: "button",
                    label: "删除",
                    icon: Trash2,
                    permissions: [permissions.fm.firmwares.delete],
                    handler: handleDelete,
                    className: "text-error/70! hover:bg-error/5!",
                  },
                ];
                return <TableActions actions={actions} data={row.original} />;
              },
            }),
          ]
        : []),
    ],
    [canDelete, handleDelete, handleUpdate, setCurrentFirmware, setOpenDrawer],
  );
  return columns;
};
