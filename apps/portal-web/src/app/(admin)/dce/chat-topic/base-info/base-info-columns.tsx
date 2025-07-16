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
import { FilePreview } from "@/components/file-preview";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { ChatTopic } from "@/features/chat-topics";
import { PresetLabelKey } from "@/features/resource-label";

const columnHelper = createColumnHelper<ChatTopic>();

export const getBaseInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  canEdit,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  canEdit: boolean;
}) => [
  columnHelper.accessor("title", {
    header: "聊天主题标题",
    size: 200,
    meta: { fixed: "left" },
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
  columnHelper.accessor("mediaAssets", {
    id: "avatar-preview",
    header: "头像",
    size: 60,
    cell: ({ row }) => {
      const mediaAssets = row.original.mediaAssets?.avatar;
      const asset =
        mediaAssets?.riv ||
        mediaAssets?.mp4 ||
        mediaAssets?.gif ||
        mediaAssets?.image;

      return (
        <div className="flex items-center justify-center">
          {asset?.url ? (
            <FilePreview file={asset.url} className="size-11 rounded-full" />
          ) : (
            <div className="flex size-[44px] items-center justify-center text-black/35">
              无
            </div>
          )}
        </div>
      );
    },
  }),
  columnHelper.accessor("mediaAssets", {
    id: "advertise-avatar-preview",
    header: "广告头像",
    size: 60,
    cell: ({ row }) => {
      const mediaAssets = row.original.mediaAssets?.advertiseAvatar;
      const asset =
        mediaAssets?.riv ||
        mediaAssets?.mp4 ||
        mediaAssets?.gif ||
        mediaAssets?.image;

      return (
        <div className="flex items-center justify-center">
          {asset?.url ? (
            <FilePreview file={asset.url} className="size-11 rounded-full" />
          ) : (
            <div className="flex size-[44px] items-center justify-center text-black/35">
              无
            </div>
          )}
        </div>
      );
    },
  }),
  columnHelper.accessor("mediaAssets", {
    id: "cover-preview",
    header: "封面图",
    size: 60,
    cell: ({ row }) => {
      const mediaAssets = row.original.mediaAssets?.cover;
      const asset =
        mediaAssets?.riv ||
        mediaAssets?.mp4 ||
        mediaAssets?.gif ||
        mediaAssets?.image;

      return (
        <div className="flex items-center justify-center">
          {asset?.url ? (
            <FilePreview file={asset.url} className="size-11 rounded-full" />
          ) : (
            <div className="flex size-[44px] items-center justify-center text-black/35">
              无
            </div>
          )}
        </div>
      );
    },
  }),
  ...(canEdit
    ? [
        columnHelper.accessor("mediaAssets", {
          header: "多媒体资源",
          size: 100,
          cell: ({ row, table }) => {
            const mediaAssets = [
              {
                label: "头像",
                field: "avatar",
                mediaAssets: row.original.mediaAssets?.avatar || {},
                presetLabelKeys: [PresetLabelKey.CHAT_TOPIC_AVATAR],
              },
              {
                label: "广告头像",
                field: "advertiseAvatar",
                mediaAssets: row.original.mediaAssets?.advertiseAvatar || {},
                presetLabelKeys: [PresetLabelKey.CHAT_TOPIC_AD_AVATAR],
              },
              {
                label: "封面图",
                field: "cover",
                mediaAssets: row.original.mediaAssets?.cover || {},
                presetLabelKeys: [PresetLabelKey.CHAT_TOPIC_COVER],
              },
            ];

            return (
              <MediaAssetsEditCell
                dir="portal/chat-topic"
                mediaAssets={mediaAssets}
                id={row.original.id}
                row={row}
                table={table}
                hideView
                onUpdate={(data) => {
                  // 提取头像和封面图URL，优先级：gif > image
                  const avatarUrl =
                    data.mediaAssets?.avatar?.gif?.url ||
                    data.mediaAssets?.avatar?.image?.url ||
                    null;
                  const coverUrl =
                    data.mediaAssets?.cover?.gif?.url ||
                    data.mediaAssets?.cover?.image?.url ||
                    null;

                  // 构建批量更新的数据对象
                  const updateData: Record<string, unknown> = {
                    mediaAssets: data.mediaAssets,
                  };

                  // 只有当值发生变化时才添加到更新数据中
                  if (avatarUrl !== row.original.avatarUrl) {
                    updateData.avatarUrl = avatarUrl;
                  }

                  if (coverUrl !== row.original.coverImageUrl) {
                    updateData.coverImageUrl = coverUrl;
                  }

                  // 一次性批量更新所有字段
                  handleUpdate({
                    rowIndex: row.index,
                    columnId: "_batch",
                    value: updateData,
                  });
                }}
              />
            );
          },
        }),
      ]
    : []),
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
