"use client";

import { PenLine, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  EditableCellCombobox,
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

import { editChatTopicSchema } from "./schema";

const columnHelper = createColumnHelper<ChatTopic>();

export const getChatTopicColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  canEdit,
  tunedLlmOptions = [],
  setChatTopic,
  setOpenDrawer,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  canEdit: boolean;
  tunedLlmOptions: { label: string; value: string }[];
  setChatTopic: (chatTopic: ChatTopic) => void;
  setOpenDrawer: (open: boolean) => void;
}) => {
  const columns = [
    columnHelper.accessor("title", {
      id: "title",
      header: "聊天主题标题",
      size: 200,
      meta: { fixed: "left", tabs: ["base-info", "tech-info", "trigger-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="title"
          rowIndex={row.index}
          schema={editChatTopicSchema.shape.title}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
        />
      ),
    }),
    columnHelper.accessor("subtitle", {
      id: "subtitle",
      header: "副标题",
      size: 420,
      meta: { tabs: ["base-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="subtitle"
          rowIndex={row.index}
          schema={editChatTopicSchema.shape.subtitle}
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
      meta: { tabs: ["base-info"] },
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
              <div className="text-foreground/35 flex size-[44px] items-center justify-center">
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
      meta: { tabs: ["base-info"] },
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
              <div className="text-foreground/35 flex size-[44px] items-center justify-center">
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
      meta: { tabs: ["base-info"] },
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
              <div className="text-foreground/35 flex size-[44px] items-center justify-center">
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
            id: "media-assets",
            header: "多媒体资源",
            size: 100,
            meta: { tabs: ["base-info"] },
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
      id: "theme-color",
      header: "主题颜色",
      size: 160,
      meta: { tabs: ["base-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellColorPicker
          columnId="themeColor"
          rowIndex={row.index}
          schema={editChatTopicSchema.shape.themeColor}
          table={table}
          updateField={handleUpdate}
          value={getValue() || ""}
        />
      ),
    }),
    columnHelper.accessor("description", {
      id: "description",
      header: "聊天主题简介",
      size: 100,
      meta: { tabs: ["base-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="description"
          rowIndex={row.index}
          schema={editChatTopicSchema.shape.description}
          title="聊天主题简介"
          table={table}
          updateField={handleUpdate}
          value={getValue()}
        />
      ),
    }),
    columnHelper.accessor("tunedLLM", {
      id: "tuned-llm",
      header: "预训练大模型",
      size: 200,
      meta: { tabs: ["tech-info"] },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="tunedLLMId"
          dataFieldName="tunedLLM"
          editorProps={{
            options: tunedLlmOptions,
            classNames: "w-full",
            placeholder: "请选择预训练大模型",
            searchAble: true,
          }}
          rowIndex={row.index}
          schema={editChatTopicSchema.shape.tunedLLMId}
          table={table}
          updateField={handleUpdate}
          valueTransformForTable={(value: unknown) =>
            value ? { id: value } : null
          }
          value={row.original.tunedLLM?.id || "--"}
        />
      ),
    }),
    columnHelper.accessor("prompt", {
      id: "prompt",
      header: "提示词",
      size: 100,
      meta: { tabs: ["tech-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="prompt"
          rowIndex={row.index}
          schema={editChatTopicSchema.shape.prompt}
          title="提示词"
          table={table}
          updateField={handleUpdate}
          value={getValue()}
        />
      ),
    }),
    columnHelper.accessor("triggerCount", {
      id: "trigger-count",
      header: "触发器总数",
      size: 200,
      meta: { tabs: ["trigger-info"] },
      cell: ({ cell }) => <>{cell.getValue()}</>,
    }),
    ...(canDelete
      ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            size: 60,
            meta: { tabs: ["base-info", "tech-info"] },
            cell: ({ row }) => (
              <div className="inline-flex w-fit space-x-2">
                <Tooltip>
                  <TooltipTrigger asChild>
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
    ...(canEdit || canDelete
      ? [
          columnHelper.display({
            id: "trigger-info-actions",
            header: "操作",
            size: 120,
            meta: { tabs: ["trigger-info"] },
            cell: ({ row }) => (
              <div className="inline-flex w-fit space-x-2">
                {canEdit ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        aria-label="Dummy edit trigger"
                        variant="ghost"
                        onClick={() => {
                          setChatTopic(row.original);
                          setOpenDrawer(true);
                        }}
                      >
                        <PenLine size={20} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>编辑</TooltipContent>
                  </Tooltip>
                ) : null}

                {canDelete ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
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
                ) : null}
              </div>
            ),
          }),
        ]
      : []),
  ];

  return columns;
};
