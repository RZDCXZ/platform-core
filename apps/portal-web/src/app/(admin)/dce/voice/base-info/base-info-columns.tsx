"use client";

import { Button } from "@repo/ui/button";
import type { UpdateFieldDto } from "@repo/ui/data-table";
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellTextarea,
} from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import type { Voice } from "@/features/voice";
import { editVoiceBaseInfoSchema } from "../schema";
import { PresetLabelKey } from "@/features/resource-label";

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
    size: 200,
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
    size: 200,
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
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        presetLabelKeys={[PresetLabelKey.VOICE_AVATAR]}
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
      />
    ),
  }),
  columnHelper.accessor("showcase", {
    header: "演示文本",
    size: 250,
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
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["audio/"]}
        presetLabelKeys={[PresetLabelKey.VOICE_SHOWCASE_AUDIO]}
        columnId="showcaseAudio"
        editorProps={{
          accept: "audio/*",
          defaultFiles: row.original.showcaseAudio
            ? [row.original.showcaseAudio]
            : undefined,
          multiple: false,
          maxFiles: 1,
          dir: "portal/voice",
        }}
        rowIndex={row.index}
        schema={editVoiceBaseInfoSchema.shape.showcaseAudio}
        table={table}
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor("originalVoice", {
    header: "原语音",
    cell: ({ row, table }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["audio/"]}
        columnId="originalVoice"
        editorProps={{
          accept: "audio/*",
          defaultFiles: row.original.originalVoice
            ? [row.original.originalVoice]
            : undefined,
          multiple: false,
          maxFiles: 1,
          dir: "portal/voice",
        }}
        rowIndex={row.index}
        schema={editVoiceBaseInfoSchema.shape.originalVoice}
        table={table}
        updateField={handleUpdate}
        presetLabelKeys={[PresetLabelKey.ORIGINAL_VOICE]}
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
