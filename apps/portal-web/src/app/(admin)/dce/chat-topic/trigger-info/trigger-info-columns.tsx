"use client";

import { PenLine, Trash2 } from "lucide-react";

import { editChatTopicTriggerInfoSchema } from "@/app/(admin)/dce/chat-topic/schema";
import { createColumnHelper, EditableCellInput } from "@/components/data-table";
import type { UpdateFieldDto } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { type ChatTopic } from "@/features/chat-topics";

const columnHelper = createColumnHelper<ChatTopic>();

export const getTriggerInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  setChatTopic,
  setOpenDrawer,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  setChatTopic: (chatTopic: ChatTopic) => void;
  setOpenDrawer: (open: boolean) => void;
}) => [
  columnHelper.accessor("title", {
    header: "聊天主题标题",
    size: 320,
    meta: { fixed: "left" },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="title"
        rowIndex={row.index}
        schema={editChatTopicTriggerInfoSchema.shape.title}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("triggerCount", {
    header: "触发器总数",
    cell: ({ cell }) => <>{cell.getValue()}</>,
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          cell: ({ row }) => (
            <div className="inline-flex w-fit space-x-2">
              <Tooltip>
                <TooltipTrigger>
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
