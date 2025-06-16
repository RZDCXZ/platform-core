import { Trash2 } from "lucide-react";

import { editTriggerInfoSchema } from "@/app/(admin)/dce/character/schema";
import { TriggerWebsiteSettingEditCell } from "@/app/(admin)/dce/components/trigger-website-setting-cell";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellSelect,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  toTriggerTypeText,
  type TriggerWebsiteSettings,
  type Trigger,
  type TriggerType,
} from "@/features/trigger";

const columnHelper = createColumnHelper<Trigger>();

export const getTriggerEditColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  triggerOptions,
  handleUpdateWebsiteSettingInfo,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  triggerOptions: {
    label: string;
    value: Partial<TriggerType>;
  }[];
  handleUpdateWebsiteSettingInfo: (params: {
    id: Trigger["id"];
    setting: TriggerWebsiteSettings;
  }) => Promise<void>;
}) => [
  columnHelper.accessor("name", {
    header: "触发器名称",
    size: 160,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editTriggerInfoSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("description", {
    header: "触发器描述",
    size: 160,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="description"
        rowIndex={row.index}
        schema={editTriggerInfoSchema.shape.description}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("key", {
    header: "*唯一 KEY",
    size: 160,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="key"
        rowIndex={row.index}
        schema={editTriggerInfoSchema.shape.key}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("type", {
    header: "*触发器类型",
    size: 160,
    cell: ({ row, cell, table }) => (
      <EditableCellSelect
        columnId="type"
        editorProps={{
          options: triggerOptions,
          className: "w-full min-w-24!",
          placeholder: "请选择触发器类型",
          menuPosition: "absolute",
        }}
        rowIndex={row.index}
        schema={editTriggerInfoSchema.shape.type}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("websiteSettings", {
    header: "触发弹出页内容",
    size: 100,
    cell: ({ row, table }) => (
      <TriggerWebsiteSettingEditCell
        setting={row.original.websiteSettings}
        id={row.original.id}
        table={table}
        handleUpdateWebsiteSettingInfo={handleUpdateWebsiteSettingInfo}
      />
    ),
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          size: 50,
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Button
                aria-label="Dummy delete partner"
                className="text-error/70! hover:bg-error/20!"
                variant="ghost"
                data-cy="partner-delete-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(row.original.id);
                }}
                size="sm"
              >
                <Trash2 size={20} className="size-5" />
              </Button>
            </div>
          ),
        }),
      ]
    : []),
];

export const triggerExportColumns = [
  columnHelper.accessor("description", {
    header: "触发器描述",
  }),
  columnHelper.accessor("key", {
    header: "唯一 KEY",
  }),
  columnHelper.accessor((row) => toTriggerTypeText(row.type), {
    id: "type",
    header: "触发器类型",
  }),
  columnHelper.accessor(
    (row) => row.websiteSettings?.h201?.character?.image?.url,
    {
      id: "characterImage",
      header: "角色图片",
    },
  ),
  columnHelper.accessor(
    (row) => row.websiteSettings?.h201?.character?.gif?.url,
    {
      id: "characterGif",
      header: "角色GIF",
    },
  ),
  columnHelper.accessor(
    (row) => row.websiteSettings?.h201?.character?.riv?.url,
    {
      id: "characterRiv",
      header: "角色RIV",
    },
  ),
  columnHelper.accessor(
    (row) => row.websiteSettings?.h201?.character?.mp4?.url,
    {
      id: "characterMp4",
      header: "角色视频",
    },
  ),
  columnHelper.accessor(
    (row) => row.websiteSettings?.h201?.signature?.image?.url,
    {
      id: "signatureImage",
      header: "签名图片",
    },
  ),
  columnHelper.accessor(
    (row) => row.websiteSettings?.h201?.signature?.gif?.url,
    {
      id: "signatureGif",
      header: "签名GIF",
    },
  ),
  columnHelper.accessor(
    (row) => row.websiteSettings?.h201?.signature?.riv?.url,
    {
      id: "signatureRiv",
      header: "签名RIV",
    },
  ),
  columnHelper.accessor(
    (row) => row.websiteSettings?.h201?.signature?.mp4?.url,
    {
      id: "signatureMp4",
      header: "签名视频",
    },
  ),
  columnHelper.accessor((row) => row.websiteSettings?.h201?.audioUrl, {
    id: "audioUrl",
    header: "展示音频",
  }),
  columnHelper.accessor((row) => row.websiteSettings?.h201?.buyLink, {
    id: "buyLink",
    header: "购买链接",
  }),
  columnHelper.accessor((row) => row.websiteSettings?.redirectTo, {
    id: "redirectTo",
    header: "跳转链接",
  }),
];
