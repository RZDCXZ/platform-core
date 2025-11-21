"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { ShoppingCart, Trash2 } from "lucide-react";
import { useMemo } from "react";

import { createLabelAction } from "@/app/(admin)/dce/components/label/action";
import {
  createColumnHelper,
  EditableCellCombobox,
  EditableCellInput,
  EditableCellTextarea,
  EditableCellUploader,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { useConfirmDialog } from "@/components/dialog";
import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import { FileTypeAlias } from "@/components/uploader/types";
import { PresetLabelKey } from "@/features/resource-label";
import type { Voice } from "@/features/voice";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { permissions } from "@/lib/route";

import { deleteVoiceById } from "./action";
import { editVoiceSchema } from "./schema";
import { useVoice } from "./use-voice";
import { VoicePromptsInfoEditCell } from "./voice-prompts-edit-cell";

const columnHelper = createColumnHelper<Voice>();

export const useVoiceColumns = () => {
  const {
    currentTab,
    handleUpdateVoice,
    handleShowShelfDrawer,
    ttsModelOptions,
    labelOptions,
  } = useVoice();

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (voiceToDelete: Voice) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除声音 <b>{voiceToDelete.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await deleteVoiceById(voiceToDelete.id);
          if (response.success) {
            toaster.success("声音删除成功");
          } else {
            toaster.error(response.message || "声音删除失败");
          }
        },
      });
    } catch {
      toaster.error("删除失败，请重试");
    }
  };

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        id: "name",
        header: "声音名称",
        meta: {
          fixed: "left",
          tabs: ["base-info", "tech-info"],
          inlineEditing: true,
        },
        maxSize: 480,
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editVoiceSchema.shape.name}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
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
      columnHelper.accessor("voicer", {
        id: "voicer",
        header: "声音作者",
        meta: { tabs: ["base-info"], inlineEditing: true },
        maxSize: 480,
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="voicer"
            rowIndex={row.index}
            schema={editVoiceSchema.shape.voicer}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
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
      columnHelper.accessor("avatar", {
        id: "avatar",
        header: "作者头像",
        meta: { tabs: ["base-info"] },
        cell: ({ row, table }) => (
          // <EditableCellUploadWithResource
          //   allowedResourceTypes={["image", "gif"]}
          //   presetLabelKeys={[PresetLabelKey.AUTHOR_AVATAR]}
          //   syncResource
          //   columnId="avatar"
          //   editorProps={{
          //     accept: "image/*",
          //     defaultFiles: row.original.avatar ? [row.original.avatar] : [],
          //     multiple: false,
          //     maxFiles: 1,
          //     dir: uploadPaths.voice.avatar(row.original.id),
          //   }}
          //   rowIndex={row.index}
          //   schema={editVoiceSchema.shape.avatar}
          //   table={table}
          //   updateField={({ columnId, value }) =>
          //     handleUpdateVoice(row.original.id, columnId, value)
          //   }
          //   uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
          //   uploadItemClassName="w-11 h-11 rounded border-0"
          //   uploadItemPreviewClassName="rounded"
          //   iconClassName="size-3"
          //   overlayClassName="rounded"
          // />
          <EditableCellUploader
            columnId="avatar"
            key={row.original.id}
            rowIndex={row.index}
            schema={editVoiceSchema.shape.avatar}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
            }
            editorProps={{
              accept: [FileTypeAlias.IMAGE],
              upload: {
                uploadDir: uploadPaths.voice.avatar(row.original.id),
              },
              enableResourcePicker: true,
              resourcePickerConfig: {
                allowedTypes: ["image", "gif"],
                presetLabelKeys: [PresetLabelKey.AUTHOR_AVATAR]
              },
              syncResource: true,
            }}
            value={row.original.avatar}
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
            schema={editVoiceSchema.shape.labelIds}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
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
      columnHelper.accessor("showcase", {
        id: "showcase",
        header: "演示文本",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="showcase"
            editTrigger="text"
            rowIndex={row.index}
            schema={editVoiceSchema.shape.showcase}
            table={table}
            title="演示文本"
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),

      columnHelper.accessor("originalVoice", {
        id: "original-voice",
        header: "原语音",
        meta: { tabs: ["base-info"] },
        cell: ({ row, table }) => (
          // <EditableCellUploadWithResource
          //   allowedResourceTypes={["audio"]}
          //   presetLabelKeys={[PresetLabelKey.ORIGINAL_VOICE]}
          //   syncResource
          //   columnId="originalVoice"
          //   editorProps={{
          //     accept: "audio/*",
          //     defaultFiles: row.original.originalVoice
          //       ? [row.original.originalVoice]
          //       : [],
          //     multiple: false,
          //     maxFiles: 1,
          //     dir: uploadPaths.voice.originalVoice(row.original.id),
          //   }}
          //   rowIndex={row.index}
          //   schema={editVoiceSchema.shape.originalVoice}
          //   table={table}
          //   updateField={({ columnId, value }) =>
          //     handleUpdateVoice(row.original.id, columnId, value)
          //   }
          //   uploadInputClassName="w-11 h-11 rounded bg-[#1E23281A] border-0"
          //   uploadItemClassName="w-11 h-11 rounded border-0"
          //   uploadItemPreviewClassName="rounded"
          //   iconClassName="size-3"
          //   overlayClassName="rounded"
          // />

          <EditableCellUploader
            columnId="originalVoice"
            key={row.original.id}
            rowIndex={row.index}
            schema={editVoiceSchema.shape.originalVoice}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
            }
            editorProps={{
              accept: [FileTypeAlias.AUDIO],
              upload: {
                uploadDir: uploadPaths.voice.originalVoice(row.original.id),
              },
              enableResourcePicker: true,
              resourcePickerConfig: {
                allowedTypes: ["audio"],
                presetLabelKeys: [PresetLabelKey.ORIGINAL_VOICE]
              },
              syncResource: true,
            }}
            value={row.original.originalVoice}
          />
        ),
      }),
      columnHelper.accessor("ttsModel.name", {
        id: "tts-model",
        header: "声音模型",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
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
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
            }
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
            value={row.original.ttsModel?.id}
          />
        ),
      }),
      columnHelper.accessor("ttsModelBackup.name", {
        id: "tts-ttsModelBackup",
        header: "备用模型",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="ttsModelBackupId"
            dataFieldName="ttsModelBackup"
            editorProps={{
              options: ttsModelOptions,
              allowClear: true,
              classNames: "w-full text-sm",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editVoiceSchema.shape.ttsModelBackupId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
            }
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
            value={row.original.ttsModelBackup?.id}
          />
        ),
      }),
      columnHelper.accessor("showcaseAudio", {
        id: "showcase-audio",
        header: "演示URL",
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
              dir: uploadPaths.voice.showcaseAudio(row.original.id),
            }}
            key={row.original.id}
            rowIndex={row.index}
            schema={editVoiceSchema.shape.showcaseAudio}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
            }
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
        meta: { tabs: ["tech-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="parameter"
            rowIndex={row.index}
            schema={editVoiceSchema.shape.parameter}
            title="参数配置"
            updateField={({ columnId, value }) =>
              handleUpdateVoice(row.original.id, columnId, value)
            }
            value={getValue()}
            table={table}
          />
        ),
      }),

      columnHelper.accessor("voicePrompts", {
        id: "voicePrompts",
        header: "交互提示词",
        meta: { tabs: ["tech-info"] },
        cell: ({ row, table }) => (
          <VoicePromptsInfoEditCell
            voicePrompts={row.original.voicePrompts}
            id={row.original.id}
            row={row}
            table={table}
          />
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: "操作",
        meta: { fixed: "right", tabs: ["base-info"] },
        cell: ({ row }) => {
          const actions: TableAction<Voice>[] = [
            {
              type: "button",
              label: "上架于角色",
              icon: ShoppingCart,
              permissions: [permissions.dce.shelf],
              handler: (voice: Voice) => handleShowShelfDrawer(true, voice),
            },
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
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intended
    [ttsModelOptions, labelOptions, canEdit],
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
