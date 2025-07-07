"use client";

import { Trash2 } from "lucide-react";

import { editChatTopicBaseInfoSchema } from "@/app/(admin)/dce/chat-topic/schema";
import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  EditableCellTextarea,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { ChatTopic } from "@/features/chat-topics";
import { PresetLabelKey } from "@/features/resource-label";

const columnHelper = createColumnHelper<ChatTopic>();

export const getBaseInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
}) => [
  columnHelper.accessor("title", {
    header: "聊天主题标题",
    size: 200,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="title"
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.title}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("subtitle", {
    header: "副标题",
    size: 420,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="subtitle"
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.subtitle}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("avatarUrl", {
    header: "聊天主题头像",
    size: 100,
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        presetLabelKeys={[PresetLabelKey.CHAT_TOPIC_AVATAR]}
        syncResource
        columnId="avatarUrl"
        editorProps={{
          accept: "image/*",
          defaultFiles: row.original.avatarUrl ? [row.original.avatarUrl] : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/chat-topic",
        }}
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.avatarUrl}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-19 h-19 rounded-full bg-[#1E23281A] border-0"
        uploadItemClassName="w-19 h-19 rounded-full border-0"
        uploadItemPreviewClassName="rounded-full"
      />
    ),
  }),
  columnHelper.accessor("coverImageUrl", {
    header: "聊天主题封面图",
    size: 160,
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        presetLabelKeys={[PresetLabelKey.CHAT_TOPIC_COVER]}
        syncResource
        columnId="coverImageUrl"
        editorProps={{
          accept: "image/*",
          defaultFiles: row.original.coverImageUrl
            ? [row.original.coverImageUrl]
            : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/chat-topic",
        }}
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.coverImageUrl}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-[111px] h-19 rounded bg-[#1E23281A] border-0"
        uploadItemClassName="w-[111px] h-19 rounded border-0"
        uploadItemPreviewClassName="rounded"
      />
    ),
  }),
  columnHelper.accessor("themeColor", {
    header: "主题颜色",
    size: 160,
    cell: ({ row, getValue, table }) => (
      <EditableCellColorPicker
        columnId="themeColor"
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.themeColor}
        table={table}
        updateField={handleUpdate}
        value={getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("description", {
    header: "聊天主题简介",
    size: 100,
    cell: ({ row, getValue, table }) => (
      <EditableCellTextarea
        columnId="description"
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.description}
        title="聊天主题简介"
        table={table}
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("mediaAssets", {
    header: "多媒体资源",
    size: 100,
    cell: ({ row, table }) => {
      const mediaAssets = [
        {
          label: "头像",
          field: "avatar",
          mediaAssets: row.original.mediaAssets?.avatar || {},
        },
        {
          label: "广告头像",
          field: "advertiseAvatar",
          mediaAssets: row.original.mediaAssets?.advertiseAvatar || {},
        },
        {
          label: "封面图",
          field: "cover",
          mediaAssets: row.original.mediaAssets?.cover || {},
        },
      ];

      return (
        <MediaAssetsEditCell
          dir="portal/chat-topic"
          id={row.original.id}
          mediaAssets={mediaAssets}
          onUpdate={(data) => {
            handleUpdate({
              rowIndex: row.index,
              columnId: "mediaAssets",
              value: data.mediaAssets,
            });
          }}
          row={row}
          table={table}
        />
      );
    },
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          size: 50,
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Tooltip>
                <TooltipTrigger>
                  <Button
                    aria-label="Dummy delete partner"
                    className="text-error/70! hover:bg-error/20!"
                    variant="ghost"
                    data-cy="partner-delete-button"
                    onClick={(event) => {
                      event.stopPropagation();
                      onDelete(row.original.id);
                    }}
                  >
                    <Trash2 size={20} />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>删除</TooltipContent>
              </Tooltip>
            </div>
          ),
        }),
      ]
    : []),
];
