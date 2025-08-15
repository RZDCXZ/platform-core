"use client";

import { Eye, ShoppingCart, Trash2 } from "lucide-react";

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
  canView,
  canShelf,
  handleShowShelfDrawer,
  tunedLlmOptions = [],
  setChatTopic,
  setOpenDrawer,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  canEdit: boolean;
  canView: boolean;
  canShelf: boolean;
  handleShowShelfDrawer: (open: boolean, chatTopic?: ChatTopic) => void;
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
              <FilePreview file={asset.url} className="rounded" />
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
              <FilePreview file={asset.url} className="rounded" />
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
          <>
            {asset?.url ? (
              <FilePreview
                file={asset.url}
                className="!w-auto rounded"
                objectFit="contain"
              />
            ) : (
              <div className="text-foreground/35 flex size-[44px] items-center justify-center">
                无
              </div>
            )}
          </>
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
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
                    const norm = (v: any) => (v == null || v === "" ? null : v);
                    // 提取头像和封面图URL，优先级：gif > image
                    const avatarUrl =
                      data.mediaAssets?.avatar?.gif?.url ||
                      data.mediaAssets?.avatar?.image?.url ||
                      null;
                    const coverUrl =
                      data.mediaAssets?.cover?.gif?.url ||
                      data.mediaAssets?.cover?.image?.url ||
                      null;

                    // 原始url（从mediaAssets对象里提取）
                    const oldAvatarUrl =
                      row.original.mediaAssets?.avatar?.gif?.url ||
                      row.original.mediaAssets?.avatar?.image?.url ||
                      null;
                    const oldCoverUrl =
                      row.original.mediaAssets?.cover?.gif?.url ||
                      row.original.mediaAssets?.cover?.image?.url ||
                      null;

                    // 构建批量更新的数据对象
                    const updateData: Record<string, unknown> = {
                      mediaAssets: data.mediaAssets,
                    };

                    // 只有当值发生变化时才添加到更新数据中
                    if (norm(avatarUrl) !== norm(oldAvatarUrl)) {
                      updateData.avatarUrl = avatarUrl;
                    }

                    if (norm(coverUrl) !== norm(oldCoverUrl)) {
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
      size: 120,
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
            classNames: "w-full text-sm",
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
      size: 120,
      meta: { tabs: ["trigger-info"] },
      cell: ({ cell }) => <>{cell.getValue()}</>,
    }),
    ...(canDelete || canShelf || canView
      ? [
          columnHelper.display({
            id: "actions",
            header: "操作",
            size: 76,
            meta: { fixed: "right", tabs: ["base-info"] },
            cell: ({ row }) => (
              <div className="inline-flex w-fit items-center space-x-2">
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      aria-label="Show DeviceSeries"
                      variant="ghost"
                      size="sm"
                      className="!h-4 !p-0"
                      onClick={(event) => {
                        event.stopPropagation();
                        handleShowShelfDrawer(true, row.original);
                      }}
                    >
                      <ShoppingCart
                        className="text-base-content/70"
                        size={16}
                      />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>上架于角色</TooltipContent>
                </Tooltip>
                {canDelete && (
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
                        <Trash2 size={16} />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>删除</TooltipContent>
                  </Tooltip>
                )}
              </div>
            ),
          }),
        ]
      : []),
    ...(canEdit || canDelete || canView
      ? [
          columnHelper.display({
            id: "trigger-info-actions",
            header: "操作",
            size: 120,
            meta: { fixed: "right", tabs: ["trigger-info"] },
            cell: ({ row }) => (
              <div className="inline-flex w-fit space-x-2">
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
                      <Eye size={20} />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>查看</TooltipContent>
                </Tooltip>
              </div>
            ),
          }),
        ]
      : []),
  ];

  return columns;
};
