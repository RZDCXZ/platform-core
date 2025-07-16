"use client";

import { Trash2 } from "lucide-react";

import { editVoiceBaseInfoSchema } from "@/app/(admin)/dce/voice/schema";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellTextarea,
  type UpdateFieldDto,
} from "@/components/data-table";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import { PresetLabelKey } from "@/features/resource-label";
import type { Voice } from "@/features/voice";

const columnHelper = createColumnHelper<Voice>();
export const getVoiceBaseInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
}) => [
  columnHelper.accessor("name", {
    header: "声音名称",
    size: 160,
    meta: { fixed: "left" },
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editVoiceBaseInfoSchema.shape.name}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("voicer", {
    header: "声音作者",
    size: 160,
    cell: ({ cell, row, table }) => (
      <EditableCellInput
        columnId="voicer"
        rowIndex={row.index}
        schema={editVoiceBaseInfoSchema.shape.voicer}
        table={table}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("avatar", {
    header: "作者头像",
    size: 100,
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        presetLabelKeys={[PresetLabelKey.AUTHOR_AVATAR]}
        syncResource
        columnId="avatar"
        editorProps={{
          defaultFiles: row.original.avatar ? [row.original.avatar] : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/voice",
        }}
        rowIndex={row.index}
        schema={editVoiceBaseInfoSchema.shape.avatar}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-19 h-19 rounded-full bg-[#1E23281A] border-0"
        uploadItemClassName="w-19 h-19 rounded-full border-0"
        uploadItemPreviewClassName="rounded-full"
      />
    ),
  }),
  columnHelper.accessor("showcase", {
    header: "演示文本",
    size: 200,
    cell: ({ row, getValue, table }) => (
      <EditableCellTextarea
        columnId="showcase"
        editTrigger="text"
        rowIndex={row.index}
        schema={editVoiceBaseInfoSchema.shape.showcase}
        table={table}
        title="演示文本"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("showcaseAudio", {
    header: "演示URL",
    size: 100,
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["audio/"]}
        presetLabelKeys={[PresetLabelKey.VOICE_SHOWCASE_AUDIO]}
        columnId="showcaseAudio"
        editorProps={{
          accept: "audio/*",
          defaultFiles: row.original.showcaseAudio
            ? [row.original.showcaseAudio]
            : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/voice",
        }}
        rowIndex={row.index}
        schema={editVoiceBaseInfoSchema.shape.showcaseAudio}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-19 h-19 rounded-full bg-[#1E23281A] border-0"
        uploadItemClassName="w-19 h-19 rounded-full border-0"
        uploadItemPreviewClassName="rounded-full"
      />
    ),
  }),
  columnHelper.accessor("originalVoice", {
    header: "原语音",
    size: 100,
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["audio/"]}
        presetLabelKeys={[PresetLabelKey.ORIGINAL_VOICE]}
        syncResource
        columnId="originalVoice"
        editorProps={{
          accept: "audio/*",
          defaultFiles: row.original.originalVoice
            ? [row.original.originalVoice]
            : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/voice",
        }}
        rowIndex={row.index}
        schema={editVoiceBaseInfoSchema.shape.originalVoice}
        table={table}
        updateField={handleUpdate}
        uploadInputClassName="w-19 h-19 rounded-full bg-[#1E23281A] border-0"
        uploadItemClassName="w-19 h-19 rounded-full border-0"
        uploadItemPreviewClassName="rounded-full"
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
