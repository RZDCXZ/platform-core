"use client";

import { Trash2 } from "lucide-react";

import {
  editChatTopicBaseInfoSchema,
  editChatTopicTechInfoSchema,
} from "@/app/(admin)/dce/chat-topic/schema";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellCombobox,
  EditableCellTextarea,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ChatTopic } from "@/features/chat-topics";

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
    header: "聊天主题标题",
    size: 480,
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
  columnHelper.accessor("tunedLLM", {
    header: "预训练大模型",
    size: 480,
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
        schema={editChatTopicTechInfoSchema.shape.tunedLLMId}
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
    header: "提示词",
    size: 100,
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
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          size: 50,
          header: "操作",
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
