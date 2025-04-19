"use client";

import { Button } from "@repo/ui/button";
import type { UpdateFieldDto } from "@repo/ui/data-table";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellSelect,
  EditableCellTextarea,
} from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { ChatTopic } from "@/features/chat-topics";

import {
  editChatTopicBaseInfoSchema,
  editChatTopicTechInfoSchema,
  editChatTopicMediaAssetsSchema,
} from "./schema";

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
    header: "标题",
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="title"
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.title}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("subtitle", {
    header: "副标题",
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="subtitle"
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.subtitle}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("avatarUrl", {
    header: "聊天主题头像",
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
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
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor("coverImageUrl", {
    header: "聊天主题封面图",
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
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
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor("description", {
    header: "聊天主题简介",
    cell: ({ row, getValue }) => (
      <EditableCellTextarea
        columnId="description"
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.description}
        title="聊天主题简介"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("mediaAssets", {
    header: "多媒体资源",
    cell: ({ row }) => {
      // 定义媒体资源字段(展示的行)
      const mediaAssetFields = [
        { type: "头像", field: "avatar" },
        { type: "广告头像", field: "advertiseAvatar" },
        { type: "封面图", field: "cover" },
      ];

      return (
        <MediaAssetsEditCell
          dir="portal/chat-topic"
          fields={mediaAssetFields}
          id={row.original.id}
          mediaAssets={row.original.mediaAssets}
          onUpdate={(data) => {
            handleUpdate({
              rowIndex: row.index,
              columnId: "mediaAssets",
              value: data.mediaAssets,
            });
          }}
          schema={editChatTopicMediaAssetsSchema}
        />
      );
    },
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Button
                aria-label="Dummy delete partner"
                className="!text-error/70 hover:!bg-error/20"
                color="ghost"
                data-cy="partner-delete-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(row.original.id);
                }}
                shape="square"
                size="sm"
              >
                <Trash size={16} />
              </Button>
            </div>
          ),
        }),
      ]
    : []),
];

export const getTechInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  tunedLlmOptions,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  tunedLlmOptions: { label: string; value: string }[];
}) => [
  columnHelper.accessor("title", {
    header: "标题",
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="title"
        rowIndex={row.index}
        schema={editChatTopicBaseInfoSchema.shape.title}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("prompt", {
    header: "提示词",
    cell: ({ row, getValue }) => (
      <EditableCellTextarea
        columnId="prompt"
        rowIndex={row.index}
        schema={editChatTopicTechInfoSchema.shape.prompt}
        title="提示词"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("tunedLLM", {
    header: "预训练大模型",
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="tunedLLMId"
        editorProps={{
          options: tunedLlmOptions,
          className: "w-full !min-w-24",
          placeholder: "请选择预训练大模型",
        }}
        rowIndex={row.index}
        schema={editChatTopicTechInfoSchema.shape.tunedLLMId}
        updateField={handleUpdate}
        value={row.original.tunedLLM?.id || "--"}
      />
    ),
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Button
                aria-label="Dummy delete partner"
                className="!text-error/70 hover:!bg-error/20"
                color="ghost"
                data-cy="partner-delete-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(row.original.id);
                }}
                shape="square"
                size="sm"
              >
                <Trash size={16} />
              </Button>
            </div>
          ),
        }),
      ]
    : []),
];
