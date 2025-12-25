import { Trash2 } from "lucide-react";

import { editTriggerInfoSchema } from "@/app/(admin)/dce/character/schema";
import {TriggerPromptsEditCell} from "@/app/(admin)/dce/components/trigger-prompts-edit-cell/trigger-prompts-edit-cell";
import { TriggerWebsiteSettingEditCell } from "@/app/(admin)/dce/components/trigger-website-setting-cell";
import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  type Trigger,
  type TriggerType,
} from "@/features/trigger";

const columnHelper = createColumnHelper<Trigger>();

export const getTriggerEditColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  triggerOptions,
  onWebsiteSettingEdit,
  onWebsiteSettingView,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (trigger: Trigger) => void;
  canDelete: boolean;
  triggerOptions: {
    label: string;
    value: Partial<TriggerType>;
  }[];
  onWebsiteSettingEdit: (trigger: Trigger) => void;
  onWebsiteSettingView: (trigger: Trigger) => void;
}) => [
  columnHelper.accessor("name", {
    header: "触发器名称",
    meta: { inlineEditing: true },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editTriggerInfoSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
        maxWidth={320}
        editorProps={{
          classNames: {
            input: "field-sizing-content",
          },
        }}
      />
    ),
  }),
  columnHelper.accessor("websiteSettings", {
    header: "触发弹出页内容",
    cell: ({ row, table }) => (
      <TriggerWebsiteSettingEditCell
        trigger={row.original}
        onEdit={onWebsiteSettingEdit}
        onView={onWebsiteSettingView}
        table={table}
      />
    ),
  }),
  columnHelper.accessor("triggerPrompts", {
    id: "triggerPrompts",
    header: "触发器提示词",
    cell: ({ row, table }) => (
      <TriggerPromptsEditCell
        triggerPrompts={row.original.triggerPrompts}
        id={row.original.id}
        row={row}
        table={table}
        title={`触发器"${row.original.name}"的触发器提示词`}
      />
    ),
  }),
  columnHelper.accessor("key", {
    header: "*唯一 KEY",
    meta: { inlineEditing: true },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="key"
        rowIndex={row.index}
        schema={editTriggerInfoSchema.shape.key}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
        maxWidth={320}
        editorProps={{
          classNames: {
            input: "field-sizing-content",
          },
        }}
      />
    ),
  }),
  columnHelper.accessor("type", {
    header: "*触发器类型",
    meta: { inlineEditing: true },
    cell: ({ row, cell, table }) => (
      <EditableCellCombobox
        columnId="type"
        editorProps={{
          options: triggerOptions,
          classNames: "w-full min-w-24! text-sm",
          placeholder: "请选择触发器类型",
          searchAble: true,
        }}
        rowIndex={row.index}
        schema={editTriggerInfoSchema.shape.type}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("description", {
    header: "触发器描述",
    meta: { inlineEditing: true },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="description"
        rowIndex={row.index}
        schema={editTriggerInfoSchema.shape.description}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
        maxWidth={320}
        editorProps={{
          classNames: {
            input: "field-sizing-content",
          },
        }}
      />
    ),
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: "actions",
          header: "操作",
          meta: { fixed: "right" },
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
                      onDelete(row.original);
                    }}
                    size="sm"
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

export const getTriggerExportColumns = (wwwEndpoint: string) => [
  columnHelper.accessor("name", {
    header: "触发器名称",
  }),
  columnHelper.accessor((row) => `${wwwEndpoint}/nfc/${row.key}`, {
    id: "triggerUrl",
    header: "触发器网址",
  }),
];
