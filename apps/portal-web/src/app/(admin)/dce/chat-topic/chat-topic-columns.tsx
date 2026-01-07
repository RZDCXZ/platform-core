"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Eye, Trash2 } from "lucide-react";
import { useMemo } from "react";

import { createLabelAction } from "@/app/(admin)/dce/components/label/action";
import { MediaAssetPreview } from "@/app/(admin)/dce/components/media-asset-preview";
import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellCombobox,
  EditableCellInput,
  EditableCellTextarea,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { EditableCellMediaAsset } from "@/components/data-table/editable-cells/editable-cell-media-asset";
import { useConfirmDialog } from "@/components/dialog";
import { MediaAssetField } from "@/components/reource-uploader/media-asset/types";
import type { ChatTopic } from "@/features/chat-topics";
import { PresetLabelKey } from "@/features/resource-label";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteChatTopicsAction } from "./action";
import { ChatTopicPromptsInfoEditCell } from "./chat-topic-prompts-edit-cell";
import { editChatTopicSchema } from "./schema";
import { useChatTopic } from "./use-chat-topic";

import type { ChatTopicWithExpandInfo } from "./types";

const columnHelper = createColumnHelper<ChatTopicWithExpandInfo>();

export const useChatTopicColumns = () => {
  const {
    currentTab,
    handleUpdateChatTopic,
    handleUpdateChatTopicWithAccessPolicy,
    tunedLlmOptions,
    tunedLlmOptionsForEdit,
    labelOptions,
    scopesOptions,
    deviceSeriesOptions,
    characterOptions,
    setChatTopic,
    setOpenDrawer,
  } = useChatTopic();

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (chatTopicToDelete: ChatTopic) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除聊天主题 <b>{chatTopicToDelete.title}</b>
            。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteChatTopicsAction(chatTopicToDelete.id);
          if (response.success) {
            toaster.success("聊天主题删除成功");
          } else {
            toaster.error(response.message || "聊天主题删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("title", {
        id: "title",
        header: "聊天主题标题",
        meta: {
          fixed: "left",
          tabs: ["base-info", "tech-info", "trigger-info", "config-info"],
          inlineEditing: true,
        },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="title"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.title}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopic(row.original.id, columnId, value)
            }
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={cell.getValue()}
          />
        ),
      }),
      columnHelper.accessor("subtitle", {
        id: "subtitle",
        header: "副标题",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="subtitle"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.subtitle}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopic(row.original.id, columnId, value)
            }
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={cell.getValue()}
          />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "avatar-preview",
        header: "头像",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.mediaAssets?.avatar}
          />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "advertise-avatar-preview",
        header: "广告头像",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.mediaAssets?.advertiseAvatar}
          />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "cover-preview",
        header: "封面图",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.mediaAssets?.cover}
          />
        ),
      }),
      ...(canEdit
        ? [
            columnHelper.accessor("mediaAssets", {
              id: "media-assets",
              header: "多媒体资源",
              meta: { tabs: ["base-info"] },
              cell: ({ row, table }) => {
                const mediaAssets: MediaAssetField[] = [
                  {
                    label: "头像",
                    id: "avatar",
                    value: row.original.mediaAssets?.avatar || {},
                    presetLabelKeys: [PresetLabelKey.CHAT_TOPIC_AVATAR],
                    dir: uploadPaths.chatTopic.mediaAsset.avatar(
                      row.original.id,
                    ),
                  },
                  {
                    label: "广告头像",
                    id: "advertiseAvatar",
                    value: row.original.mediaAssets?.advertiseAvatar || {},
                    presetLabelKeys: [PresetLabelKey.CHAT_TOPIC_AD_AVATAR],
                    dir: uploadPaths.chatTopic.mediaAsset.advertiseAvatar(
                      row.original.id,
                    ),
                  },
                  {
                    label: "封面图",
                    id: "cover",
                    value: row.original.mediaAssets?.cover || {},
                    presetLabelKeys: [PresetLabelKey.CHAT_TOPIC_COVER],
                    dir: uploadPaths.chatTopic.mediaAsset.cover(
                      row.original.id,
                    ),
                  },
                ];

                return (
                  <EditableCellMediaAsset
                    value={mediaAssets}
                    table={table}
                    canView={false}
                    title={`聊天主题"${row.original.title}"的多媒体资源`}
                    onUpdate={(data) => {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
                      const norm = (v: any) =>
                        v == null || v === "" ? null : v;
                      // 提取头像和封面图URL，优先级：gif > image
                      const avatarUrl =
                        data.avatar?.gif?.url ||
                        data.avatar?.image?.url ||
                        null;
                      const coverUrl =
                        data.cover?.gif?.url || data.cover?.image?.url || null;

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
                        mediaAssets: data,
                      };

                      // 只有当值发生变化时才添加到更新数据中
                      if (norm(avatarUrl) !== norm(oldAvatarUrl)) {
                        updateData.avatarUrl = avatarUrl;
                      }

                      if (norm(coverUrl) !== norm(oldCoverUrl)) {
                        updateData.coverImageUrl = coverUrl;
                      }

                      // 一次性批量更新所有字段
                      handleUpdateChatTopic(
                        row.original.id,
                        "_batch",
                        updateData,
                      );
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
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellColorPicker
            columnId="themeColor"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.themeColor}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopic(row.original.id, columnId, value)
            }
            value={getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("labels", {
        id: "labels",
        header: "Label",
        size: 400,
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="labelIds"
            editorProps={{
              options: labelOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择或创建Label",
              searchAble: true,
              createAble: true,
              onCreateOption: async (inputValue) => {
                // 创建新label的逻辑
                const newLabel = await createLabelAction(
                  {
                    name: inputValue.trim(),
                    color: "#8c8c8c",
                  },
                  false, // 为了保证交互，不调用这里的revalidatePath，而是通过updateLabelAction的revalidatePath确保labelOptions的同步
                );
                //把新Label添加到labelOptions中
                labelOptions.push({
                  value: newLabel.data?.id ?? "",
                  label: newLabel.data?.name ?? "",
                  color: newLabel.data?.color ?? "#8c8c8c",
                });
                // 返回
                return {
                  value: newLabel.data?.id ?? "",
                  label: newLabel.data?.name ?? "",
                  color: newLabel.data?.color ?? "#8c8c8c",
                };
              },
            }}
            dataFieldName="labels"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.labelIds}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopic(row.original.id, columnId, value)
            }
            value={row.original.labels?.map((label) => label.id) || []}
            valueTransformForTable={(value: unknown) => {
              if (Array.isArray(value)) {
                return value.map((id: unknown) => ({ id }));
              }
              return value;
            }}
          />
        ),
      }),
      columnHelper.accessor("description", {
        id: "description",
        header: "聊天主题简介",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="description"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.description}
            title={`聊天主题"${row.original.title}"的聊天主题简介`}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopic(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
      columnHelper.accessor("tunedLLM", {
        id: "tuned-llm",
        header: "预训练大模型",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="tunedLLMId"
            dataFieldName="tunedLLM"
            editorProps={{
              options: tunedLlmOptionsForEdit,
              classNames: "w-full text-sm",
              placeholder: "请选择预训练大模型",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.tunedLLMId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopic(row.original.id, columnId, value)
            }
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
            value={row.original.tunedLLM?.id || "--"}
          />
        ),
      }),
      columnHelper.accessor("tunedLLMBackup", {
        id: "tuned-llm-backup",
        header: "备用模型",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="tunedLLMBackupId"
            dataFieldName="tunedLLMBackup"
            editorProps={{
              allowClear: true,
              options: tunedLlmOptionsForEdit,
              classNames: "w-full text-sm",
              placeholder: "请选择备用模型",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.tunedLLMBackupId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopic(row.original.id, columnId, value)
            }
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
            value={row.original.tunedLLMBackup?.id}
          />
        ),
      }),
      columnHelper.accessor("prompt", {
        id: "prompt",
        header: "提示词",
        meta: { tabs: ["tech-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="prompt"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.prompt}
            title={`聊天主题"${row.original.title}"的提示词`}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopic(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
      columnHelper.accessor("chatTopicPrompts", {
        id: "chatTopicPrompts",
        header: "交互提示词",
        meta: { tabs: ["tech-info"] },
        cell: ({ row, table }) => (
          <ChatTopicPromptsInfoEditCell
            chatTopicPrompts={row.original.chatTopicPrompts}
            id={row.original.id}
            row={row}
            table={table}
            title={`聊天主题"${row.original.title}"的交互提示词`}
          />
        ),
      }),
      columnHelper.accessor("triggerCount", {
        id: "trigger-count",
        header: "触发器总数",
        meta: { tabs: ["trigger-info"] },
        cell: ({ cell }) => <>{cell.getValue()}</>,
      }),
      // 配置信息相关列
      columnHelper.accessor("shelfToScopes", {
        id: "shelfToScopes",
        header: "已上架于 APP",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfToScopes"
            editorProps={{
              options: scopesOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择 APP",
              searchAble: true,
            }}
            dataFieldName="shelfToScopes"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.shelfToScopes}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopicWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={row.original.shelfToScopes?.map((item) => item.value) || []}
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
            disableEdit={!row.original.canShelf}
          />
        ),
      }),
      columnHelper.accessor("shelfToDeviceSeries", {
        id: "shelfToDeviceSeries",
        header: "已上架于设备系列",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfToDeviceSeries"
            editorProps={{
              options: deviceSeriesOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择设备系列",
              searchAble: true,
            }}
            dataFieldName="shelfToDeviceSeries"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.shelfToDeviceSeries}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopicWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={
              row.original.shelfToDeviceSeries?.map((item) => item.value) || []
            }
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
            disableEdit={!row.original.canShelf}
          />
        ),
      }),
      columnHelper.accessor("shelfToCharacters", {
        id: "shelfToCharacters",
        header: "已上架于角色",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfToCharacters"
            editorProps={{
              options: characterOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择角色",
              searchAble: true,
            }}
            dataFieldName="shelfToCharacters"
            rowIndex={row.index}
            schema={editChatTopicSchema.shape.shelfToCharacters}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateChatTopicWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={
              row.original.shelfToCharacters?.map((item) => item.value) || []
            }
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
            disableEdit={!row.original.canShelf}
          />
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: "操作",
        meta: { fixed: "right", tabs: ["base-info"] },
        cell: ({ row }) => {
          const actions: TableAction<ChatTopic>[] = [
            {
              type: "button",
              label: "删除",
              icon: Trash2,
              className: "text-error/70! hover:bg-error/5!",
              permissions: [permissions.dce.delete],
              handler: () => handleDelete(row.original),
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
      columnHelper.display({
        id: "trigger-info-actions",
        header: "操作",
        meta: { fixed: "right", tabs: ["trigger-info"] },
        cell: ({ row }) => {
          const actions: TableAction<ChatTopic>[] = [
            {
              type: "button",
              label: "查看",
              icon: Eye,
              permissions: [permissions.dce.view],
              handler: (chatTopic: ChatTopic) => {
                setChatTopic(chatTopic);
                setOpenDrawer(true);
              },
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 函数不依赖外部状态，虽然每次重新创建但逻辑相同
    [
      tunedLlmOptions,
      tunedLlmOptionsForEdit,
      scopesOptions,
      deviceSeriesOptions,
      characterOptions,
      canEdit,
    ],
  );

  const columnVisibility = useMemo(() => {
    const visibility: Record<string, boolean> = {};

    columns.forEach((column) => {
      if (column.id) {
        const isVisible =
          column.meta?.tabs?.includes(currentTab || "") ?? false;
        visibility[column.id] = isVisible;
      }
    });

    return visibility;
  }, [columns, currentTab]);

  return { columns, columnVisibility };
};
