"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { copyToClipboard } from "@repo/ts-utils/copy";
import { createColumnHelper } from "@tanstack/react-table";
import { Link, PenLine, Trash2 } from "lucide-react";

import { updateFirmwareAction } from "@/app/(admin)/fm/firmwares/action";
import { useFirmwares } from "@/app/(admin)/fm/firmwares/use-firmwares";
import { TableAction, TableActions } from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { Uploader, UploadFileInfo } from "@/components/uploader";
import { createMd5Processor } from "@/components/uploader/processors";
import { Md5Result } from "@/components/uploader/utils";
import { Firmware } from "@/features/firmware";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

export type FirmwareExtraInfo = {
  field: string;
  name: string;
  url?: string | null;
  md5?: string | null;
};

const columnHelper = createColumnHelper<FirmwareExtraInfo>();

export const useFirmwareExtraColumns = () => {
  const toaster = useToast();
  const { confirm } = useConfirmDialog();
  const { setCurrentFirmware, currentFirmware } = useFirmwares();

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.fm.firmwares.edit],
  });

  const handleEdit = async (
    info: FirmwareExtraInfo,
    isRemove: boolean = false,
  ) => {
    if (!currentFirmware) return;
    try {
      const res = await callActionWithIntercept(
        () =>
          updateFirmwareAction(currentFirmware.id, {
            [`${info.field}Url`]: info.url,
            [`${info.field}Md5`]: info.md5,
          }),
        {
          toast: toaster,
        },
      );
      if (!res) return;
      if (res.success) {
        toaster.success(`${info.name} ${isRemove ? "移除" : "更新"}成功`);
        setCurrentFirmware(
          (prev) =>
            ({
              ...prev,
              [`${info.field}Url`]: info.url,
              [`${info.field}Md5`]: info.md5,
            }) as Firmware,
        );
      }
    } catch {
      toaster.error(`${info.name} ${isRemove ? "移除" : "更新"}失败`);
    }
  };

  const handleRemove = async (info: FirmwareExtraInfo) => {
    await confirm({
      title: "确认移除",
      description: (
        <div>
          您即将移除 <b>{info.name}</b> 的信息。您确定要继续吗？
        </div>
      ),
      onConfirm: async () => handleEdit(info, true),
    });
  };

  const handleUploadFile = async (
    fileInfo: UploadFileInfo,
    extraInfo: FirmwareExtraInfo,
  ) => {
    if (!fileInfo.url) return;
    if (!fileInfo.metadata?.md5) return;
    const md5 = (fileInfo.metadata.md5 as Md5Result).md5;
    if (!md5) return;
    const url = fileInfo.url;

    await handleEdit({ ...extraInfo, md5, url });
  };

  return [
    columnHelper.accessor("name", {
      id: "name",
      header: "数据扩展",
    }),
    columnHelper.accessor("url", {
      id: "url",
      header: "url",
      cell: ({ getValue }) => getValue() || "--",
    }),
    columnHelper.display({
      id: "actions",
      header: "操作",
      meta: {
        fixed: "right",
      },
      cell: ({ row }) => {
        const actions: TableAction<FirmwareExtraInfo>[] = [];
        if (row.original.url) {
          actions.push({
            type: "button",
            label: "复制链接",
            icon: Link,
            permissions: [permissions.fm.firmwares.view],
            handler: () => {
              if (row.original.url) {
                copyToClipboard(row.original.url);
                toaster.success("链接已复制到剪贴板");
              }
            },
          });
          if (canEdit) {
            actions.push({
              type: "button",
              label: "移除",
              icon: Trash2,
              className: "text-error/70! hover:bg-error/5!",
              permissions: [permissions.fm.firmwares.edit],
              handler: () =>
                handleRemove({ ...row.original, md5: null, url: null }),
            });
          }
        }
        if (canEdit && !row.original.url) {
          actions.push({
            type: "button",
            label: "编辑",
            icon: PenLine,
            permissions: [permissions.fm.firmwares.edit],
            renderAction: () => (
              <Uploader
                layout={{
                  showList: false,
                  selectorConfigs: {
                    button: {
                      icon: <PenLine />,
                      text: "",
                      variant: "ghost",
                    },
                  },
                }}
                className="[&_button]:p-0 [&_button]:hover:bg-transparent"
                upload={{ uploadDir: uploadPaths.firmware.ext }}
                context={{
                  callbacks: {
                    onSuccess: (fileInfo) =>
                      handleUploadFile(fileInfo, row.original),
                  },
                  processorConfig: {
                    processors: [createMd5Processor()],
                    timeout: 30000,
                  },
                }}
              />
            ),
          });
        }
        return <TableActions actions={actions} data={row.original} />;
      },
    }),
  ];
};
