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

import type { ChatTopic } from "@/features/chat-topics";
import {
  editChatTopicBaseInfoSchema,
  editChatTopicTechInfoSchema,
} from "../schema";

const columnHelper = createColumnHelper<ChatTopic>();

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
    size: 300,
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
  columnHelper.accessor("prompt", {
    header: "提示词",
    cell: ({ row, getValue, table }) => (
      <EditableCellTextarea
        columnId="prompt"
        rowIndex={row.index}
        schema={editChatTopicTechInfoSchema.shape.prompt}
        title="提示词"
        table={table}
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("tunedLLM", {
    header: "预训练大模型",
    size: 400,
    cell: ({ row, table }) => (
      <EditableCellSelect
        columnId="tunedLLMId"
        dataFieldName="tunedLLM"
        editorProps={{
          options: tunedLlmOptions,
          className: "w-full !w-[400px]",
          placeholder: "请选择预训练大模型",
        }}
        rowIndex={row.index}
        schema={editChatTopicTechInfoSchema.shape.tunedLLMId}
        table={table}
        updateField={handleUpdate}
        valueTransformForTable={(value) => {
          return value ? { id: value } : null;
        }}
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
