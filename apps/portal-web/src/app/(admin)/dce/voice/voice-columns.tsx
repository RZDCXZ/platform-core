"use client";

import { ShoppingCart, Trash2 } from "lucide-react";

import {
  createColumnHelper,
  EditableCellCombobox,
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

import { editVoiceSchema } from "./schema";

const columnHelper = createColumnHelper<Voice>();

export const getVoiceColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  canShelf,
  canView,
  handleShowShelfDrawer,
  ttsModelOptions = [],
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  canShelf: boolean;
  canView: boolean;
  handleShowShelfDrawer: (open: boolean, voice?: Voice) => void;
  ttsModelOptions?: { label: string; value: string }[];
}) => {
  const columns = [
    columnHelper.accessor("name", {
      id: "name",
      header: "声音名称",
      size: 160,
      meta: { fixed: "left", tabs: ["base-info", "tech-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="name"
          rowIndex={row.index}
          schema={editVoiceSchema.shape.name}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
        />
      ),
    }),
    columnHelper.accessor("voicer", {
      id: "voicer",
      header: "声音作者",
      size: 160,
      meta: { tabs: ["base-info"] },
      cell: ({ cell, row, table }) => (
        <EditableCellInput
          columnId="voicer"
          rowIndex={row.index}
          schema={editVoiceSchema.shape.voicer}
          table={table}
          updateField={handleUpdate}
          value={cell.getValue()}
        />
      ),
    }),
    columnHelper.accessor("avatar", {
      id: "avatar",
      header: "作者头像",
      size: 100,
      meta: { tabs: ["base-info"] },
      cell: ({ row, table }) => (
        <EditableCellUploadWithResource
          allowedResourceTypes={["image", "gif"]}
          presetLabelKeys={[PresetLabelKey.AUTHOR_AVATAR]}
          syncResource
          columnId="avatar"
          editorProps={{
            accept: "image/*",
            defaultFiles: row.original.avatar ? [row.original.avatar] : [],
            multiple: false,
            maxFiles: 1,
            dir: "portal/voice",
          }}
          rowIndex={row.index}
          schema={editVoiceSchema.shape.avatar}
          table={table}
          updateField={handleUpdate}
          uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
          uploadItemClassName="w-11 h-11 rounded border-0"
          uploadItemPreviewClassName="rounded"
          iconClassName="size-3"
          overlayClassName="rounded"
        />
      ),
    }),
    columnHelper.accessor("showcase", {
      id: "showcase",
      header: "演示文本",
      size: 200,
      meta: { tabs: ["base-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="showcase"
          editTrigger="text"
          rowIndex={row.index}
          schema={editVoiceSchema.shape.showcase}
          table={table}
          title="演示文本"
          updateField={handleUpdate}
          value={getValue()}
        />
      ),
    }),

    columnHelper.accessor("originalVoice", {
      id: "original-voice",
      header: "原语音",
      size: 100,
      meta: { tabs: ["base-info"] },
      cell: ({ row, table }) => (
        <EditableCellUploadWithResource
          allowedResourceTypes={["audio"]}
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
          schema={editVoiceSchema.shape.originalVoice}
          table={table}
          updateField={handleUpdate}
          uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
          uploadItemClassName="w-11 h-11 rounded border-0"
          uploadItemPreviewClassName="rounded"
          iconClassName="size-3"
          overlayClassName="rounded"
        />
      ),
    }),
    columnHelper.accessor("ttsModel.name", {
      id: "tts-model",
      header: "声音模型",
      size: 160,
      meta: { tabs: ["tech-info"] },
      cell: ({ row, table }) => (
        <EditableCellCombobox
          columnId="ttsModelId"
          dataFieldName="ttsModel"
          editorProps={{
            options: ttsModelOptions,
            classNames: "w-full text-sm",
            searchAble: true,
          }}
          rowIndex={row.index}
          schema={editVoiceSchema.shape.ttsModelId}
          table={table}
          updateField={handleUpdate}
          valueTransformForTable={(value: unknown) =>
            value ? { id: value } : null
          }
          value={row.original.ttsModel?.id}
        />
      ),
    }),
    columnHelper.accessor("showcaseAudio", {
      id: "showcase-audio",
      header: "演示URL",
      size: 100,
      meta: { tabs: ["tech-info"] },
      cell: ({ row, table }) => (
        <EditableCellUploadWithResource
          allowedResourceTypes={["audio"]}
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
          schema={editVoiceSchema.shape.showcaseAudio}
          table={table}
          updateField={handleUpdate}
          uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
          uploadItemClassName="w-11 h-11 rounded border-0"
          uploadItemPreviewClassName="rounded"
          iconClassName="size-3"
          overlayClassName="rounded"
        />
      ),
    }),
    columnHelper.accessor("parameter", {
      id: "parameter",
      header: "参数配置",
      size: 100,
      meta: { tabs: ["tech-info"] },
      cell: ({ row, getValue, table }) => (
        <EditableCellTextarea
          columnId="parameter"
          rowIndex={row.index}
          schema={editVoiceSchema.shape.parameter}
          title="参数配置"
          updateField={handleUpdate}
          value={getValue()}
          table={table}
        />
      ),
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
                        size="sm"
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
  ];

  return columns;
};
