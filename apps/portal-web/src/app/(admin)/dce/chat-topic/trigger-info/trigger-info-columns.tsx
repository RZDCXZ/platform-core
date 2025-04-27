"use client";

import { Button } from "@repo/ui/button";
import type { UpdateFieldDto } from "@repo/ui/data-table";
import { createColumnHelper, EditableCellInput } from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import { ChatTopic } from "@/features/chat-topics";
import { editChatTopicTriggerInfoSchema } from "../schema";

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
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="title"
        rowIndex={row.index}
        schema={editChatTopicTriggerInfoSchema.shape.title}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("triggerCount", {
    header: "触发器总数",
    cell: ({ cell, row }) => {
      return (
        <Button
          variant="link"
          onClick={() => {
            setChatTopic(row.original);
            setOpenDrawer(true);
          }}
        >
          {cell.getValue()}
        </Button>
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
