"use client";

import { uploadPaths } from "@repo/shared-module/common/upload-paths.config";
import { Eye, Trash2 } from "lucide-react";
import { useMemo } from "react";

import { CharacterPromptsEditCell } from "@/app/(admin)/dce/character/character-prompts-edit-cell.tsx";
import { createLabelAction } from "@/app/(admin)/dce/components/label/action";
import { MediaAssetPreview } from "@/app/(admin)/dce/components/media-asset-preview";
import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellCombobox,
  EditableCellInput,
  EditableCellTextarea,
  TableActions,
  type TableAction,
} from "@/components/data-table";
import { EditableCellMediaAsset } from "@/components/data-table/editable-cells/editable-cell-media-asset";
import { useConfirmDialog } from "@/components/dialog";
import { MediaAssetField } from "@/components/reource-uploader/media-asset/types";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Character } from "@/features/character";
import { genderOptions, typeOptions } from "@/features/character/dto";
import { PresetLabelKey } from "@/features/resource-label";
import { usePermission } from "@/hooks/use-permission";
import { useToast } from "@/hooks/use-toast";
import { callActionWithIntercept } from "@/lib/action";
import { permissions } from "@/lib/route";

import { deleteCharacterAction } from "./action";
import { AuthorInfoEditCell } from "./author-edit-cell";
import { editCharacterSchema } from "./schema";
import { CharacterWithExpandInfo } from "./types";
import { useCharacter } from "./use-character";

const columnHelper = createColumnHelper<CharacterWithExpandInfo>();

export const useCharacterColumns = () => {
  const {
    currentTab,
    handleUpdateCharacter,
    handleUpdateCharacterWithAccessPolicy,
    // handleShowShelfDrawer,
    tagOptions,
    labelOptions,
    tunedLlmOptionsForEdit,
    voiceOptions,
    chatTopicOptions,
    deviceSeriesOptions,
    scopesOptions,
    setCharacter,
    setOpenDrawer,
    setDebugCharacterId,
    setShowDebugDialog,
  } = useCharacter();

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const { confirm } = useConfirmDialog();
  const toaster = useToast();

  const handleDelete = async (characterToDelete: Character) => {
    try {
      await confirm({
        title: "确认删除",
        description: (
          <div>
            您即将删除角色 <b>{characterToDelete.name}</b>。您确定要继续吗？
          </div>
        ),
        onConfirm: async () => {
          const response = await callActionWithIntercept(
            () => deleteCharacterAction(characterToDelete.id),
            { toast: toaster },
          );

          if (!response) return;

          if (response.success) {
            toaster.success("角色删除成功");
          } else {
            toaster.error(response.message || "角色删除失败");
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
        header: "角色名称",
        meta: {
          fixed: "left",
          tabs: [
            "base-info",
            "tech-info",
            "trigger-info",
            "figurine-info",
            "config-info",
          ],
          inlineEditing: true,
        },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="name"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.name}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={cell.getValue()}
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
          />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "avatar-preview",
        header: "头像",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.mediaAssets?.avatar}
          />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "advertise-avatar-preview",
        header: "广告头像",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.mediaAssets?.advertiseAvatar}
          />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "portrait-preview",
        header: "肖像图",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.mediaAssets?.portrait}
          />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "background-preview",
        header: "背景",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            key={row.original.id}
            assets={row.original.mediaAssets?.background}
          />
        ),
      }),
      ...(canEdit
        ? [
            columnHelper.accessor("mediaAssets", {
              id: "media-assets",
              header: "多媒体资源",
              meta: { tabs: ["base-info"] },
              cell: ({ row, table }) => {
                const mediaAssets: MediaAssetField[] = [
                  {
                    label: "头像",
                    id: "avatar",
                    value: row.original.mediaAssets?.avatar || {},
                    presetLabelKeys: [PresetLabelKey.CHARACTER_AVATAR],
                    dir: uploadPaths.character.mediaAsset.avatar(
                      row.original.id,
                    ),
                  },
                  {
                    label: "广告头像",
                    id: "advertiseAvatar",
                    value: row.original.mediaAssets?.advertiseAvatar || {},
                    presetLabelKeys: [PresetLabelKey.CHARACTER_AD_AVATAR],
                    dir: uploadPaths.character.mediaAsset.advertiseAvatar(
                      row.original.id,
                    ),
                  },
                  {
                    label: "肖像图",
                    id: "portrait",
                    value: row.original.mediaAssets?.portrait || {},
                    presetLabelKeys: [PresetLabelKey.CHARACTER_PORTRAIT_PHOTO],
                    dir: uploadPaths.character.mediaAsset.portrait(
                      row.original.id,
                    ),
                  },
                  {
                    label: "背景",
                    id: "background",
                    value: row.original.mediaAssets?.background || {},
                    presetLabelKeys: [PresetLabelKey.CHARACTER_BACKGROUND],
                    dir: uploadPaths.character.mediaAsset.background(
                      row.original.id,
                    ),
                  },
                ];

                return (
                  <EditableCellMediaAsset
                    value={mediaAssets}
                    table={table}
                    canView={false}
                    title={`角色"${row.original.name}"的多媒体资源`}
                    onUpdate={(data) => {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
                      const norm = (v: any) =>
                        v == null || v === "" ? null : v;
                      // 提取头像和肖像图URL，优先级：gif > image
                      const avatarUrl =
                        data.avatar?.gif?.url ||
                        data.avatar?.image?.url ||
                        null;
                      const portraitUrl =
                        data.portrait?.gif?.url ||
                        data.portrait?.image?.url ||
                        null;

                      // 原始url（从mediaAssets对象里提取）
                      const oldAvatarUrl =
                        row.original.mediaAssets?.avatar?.gif?.url ||
                        row.original.mediaAssets?.avatar?.image?.url ||
                        null;
                      const oldPortraitUrl =
                        row.original.mediaAssets?.portrait?.gif?.url ||
                        row.original.mediaAssets?.portrait?.image?.url ||
                        null;

                      // 构建批量更新的数据对象
                      const updateData: Record<string, unknown> = {
                        mediaAssets: data,
                      };

                      // 只有当值发生变化时才添加到更新数据中
                      if (norm(avatarUrl) !== norm(oldAvatarUrl)) {
                        updateData.avatar = avatarUrl;
                      }
                      if (norm(portraitUrl) !== norm(oldPortraitUrl)) {
                        updateData.portraitPhotoUrl = portraitUrl;
                      }

                      // 一次性批量更新所有字段
                      handleUpdateCharacter(
                        row.original.id,
                        "_batch",
                        updateData,
                      );
                    }}
                  />
                );
              },
            }),
          ]
        : []),
      columnHelper.accessor("type", {
        id: "type",
        header: "角色类型",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="type"
            editorProps={{
              options: typeOptions,
              searchAble: false,
              classNames: "text-sm",
            }}
            rowIndex={row.index}
            schema={editCharacterSchema.shape.type}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={row.original.type}
          />
        ),
      }),
      columnHelper.accessor("gender", {
        id: "gender",
        header: "角色性别",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="gender"
            editorProps={{
              options: genderOptions,
              classNames: "w-full text-sm",
              placeholder: "请选择角色性别",
              searchAble: false,
            }}
            rowIndex={row.index}
            schema={editCharacterSchema.shape.gender}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={row.original.gender}
          />
        ),
      }),
      columnHelper.accessor("age", {
        id: "age",
        header: "角色年龄",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="age"
            onlyNumber
            rowIndex={row.index}
            schema={editCharacterSchema.shape.age}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={cell.getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("genderString", {
        id: "gender-string",
        header: "自定义性别",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="genderString"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.genderString}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={cell.getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("ageString", {
        id: "age-string",
        header: "自定义年龄",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="ageString"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.ageString}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={cell.getValue() || ""}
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
                const newLabel = await callActionWithIntercept(
                  () =>
                    createLabelAction(
                      {
                        name: inputValue.trim(),
                        color: "#8c8c8c",
                      },
                      false, // 为了保证交互，不调用这里的revalidatePath，而是通过updateLabelAction的revalidatePath确保labelOptions的同步
                    ),
                  { toast: toaster },
                );

                if (!newLabel || !newLabel.success) {
                  // 如果创建失败，返回一个临时的选项
                  return {
                    value: "",
                    label: inputValue.trim(),
                    color: "#8c8c8c",
                  };
                }

                //把新Label添加到labelOptions中
                const option = {
                  value: newLabel.data?.id ?? "",
                  label: newLabel.data?.name ?? "",
                  color: newLabel.data?.color ?? "#8c8c8c",
                };
                labelOptions.push(option);
                // 返回
                return option;
              },
            }}
            dataFieldName="labels"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.labelIds}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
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
      columnHelper.accessor("keywords", {
        id: "keywords",
        header: "搜索关键字",
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ cell, row, table }) => (
          <EditableCellInput
            columnId="keywords"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.keywords}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            editorProps={{
              classNames: {
                input: "field-sizing-content",
              },
            }}
            value={cell.getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("tags", {
        id: "tags",
        header: "角色标签",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["base-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="tagIds"
            editorProps={{
              options: tagOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择标签",
              searchAble: true,
            }}
            dataFieldName="tags"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.tagIds}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={row.original.tags?.map((tag) => tag.id) || []}
            valueTransformForTable={(value: unknown) => {
              if (Array.isArray(value)) {
                return value.map((id: unknown) => ({ id }));
              }
              return value;
            }}
          />
        ),
      }),
      columnHelper.accessor("bgColor", {
        id: "bg-color",
        header: "背景色",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellColorPicker
            columnId="bgColor"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.bgColor}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={getValue() || ""}
          />
        ),
      }),
      columnHelper.accessor("intro", {
        id: "intro",
        header: "角色介绍",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="intro"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.intro}
            title={`角色"${row.original.name}"的角色介绍`}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
      columnHelper.accessor("story", {
        id: "story",
        header: "角色故事",
        meta: { tabs: ["base-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="story"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.story}
            title={`角色"${row.original.name}"的角色故事`}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={getValue()}
          />
        ),
      }),
      columnHelper.accessor("animator", {
        id: "animator",
        header: "作者信息",
        meta: { tabs: ["base-info"] },
        cell: ({ row, table }) => (
          <AuthorInfoEditCell
            animator={row.original.animator}
            designer={row.original.designer}
            id={row.original.id}
            row={row}
            table={table}
            title={`角色"${row.original.name}"的作者信息`}
          />
        ),
      }),
      columnHelper.accessor("voice", {
        id: "voice",
        header: "声音资源",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="voiceId"
            dataFieldName="voice"
            editorProps={{
              options: voiceOptions,
              classNames: "w-full w-[400px]! text-sm",
              placeholder: "请选择声音",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editCharacterSchema.shape.voiceId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={row.original.voice?.id}
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
          />
        ),
      }),
      columnHelper.accessor("voiceBackup", {
        id: "voiceBackup",
        header: "备用声音",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="voiceBackupId"
            dataFieldName="voiceBackup"
            editorProps={{
              options: voiceOptions,
              allowClear: true,
              classNames: "w-full w-[400px]! text-sm",
              placeholder: "请选择备用声音",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editCharacterSchema.shape.voiceBackupId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={row.original.voiceBackup?.id}
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
          />
        ),
      }),
      columnHelper.accessor("prompt", {
        id: "prompt",
        header: "提示词",
        meta: { tabs: ["tech-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="prompt"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.prompt}
            title={`角色"${row.original.name}"的提示词`}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={getValue()}
            table={table}
          />
        ),
      }),
      columnHelper.accessor("characterPrompts", {
        id: "characterPrompts",
        header: "交互提示词",
        meta: { tabs: ["tech-info"] },
        cell: ({ row, table }) => (
          <CharacterPromptsEditCell
            characterPrompts={row.original.characterPrompts}
            id={row.original.id}
            row={row}
            table={table}
            title={`角色"${row.original.name}"的交互提示词`}
          />
        ),
      }),
      columnHelper.accessor("tunedLLM", {
        id: "tuned-llm",
        header: "预训练大模型",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="tunedLLMId"
            dataFieldName="tunedLLM"
            editorProps={{
              options: tunedLlmOptionsForEdit,
              classNames: "w-full w-[400px]! text-sm",
              placeholder: "请选择预训练大模型",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editCharacterSchema.shape.tunedLLMId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={row.original.tunedLLM?.id}
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
          />
        ),
      }),
      columnHelper.accessor("tunedLLMBackup.name", {
        id: "tuned-llm-backup",
        header: "备用模型",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="tunedLLMBackupId"
            dataFieldName="tunedLLMBackup"
            editorProps={{
              options: tunedLlmOptionsForEdit,
              allowClear: true,
              classNames: "w-full text-sm",
              searchAble: true,
            }}
            rowIndex={row.index}
            schema={editCharacterSchema.shape.tunedLLMBackupId}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            valueTransformForTable={(value: unknown) =>
              value ? { id: value } : null
            }
            value={row.original.tunedLLMBackup?.id}
          />
        ),
      }),
      columnHelper.accessor("parameter", {
        id: "parameter",
        header: "拓展信息",
        meta: { tabs: ["tech-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="parameter"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.parameter}
            title={`角色"${row.original.name}"的拓展信息`}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacter(row.original.id, columnId, value)
            }
            value={getValue()}
            editorProps={{ className: "font-mono" }}
          />
        ),
      }),
      columnHelper.display({
        id: "debug-info",
        header: "调试信息",
        meta: { tabs: ["tech-info"] },
        cell: ({ row }) => (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setDebugCharacterId(row.original.id);
                  setShowDebugDialog(true);
                }}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>查看</TooltipContent>
          </Tooltip>
        ),
      }),
      columnHelper.accessor("triggerCount", {
        id: "trigger-count",
        header: "触发器总数",
        meta: { tabs: ["trigger-info"] },
        cell: ({ cell }) => <>{cell.getValue()}</>,
      }),
      columnHelper.accessor("figurineCount", {
        id: "figurine-count",
        header: "小塑像总数",
        meta: { tabs: ["figurine-info"] },
        cell: ({ cell }) => <>{cell.getValue()}</>,
      }),
      columnHelper.accessor("shelfToScopes", {
        id: "shelfToScopes",
        header: "已上架于 APP",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfToScopes"
            editorProps={{
              options: scopesOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择 APP",
              searchAble: true,
            }}
            dataFieldName="shelfToScopes"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.shelfToScopes}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacterWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={row.original.shelfToScopes.map((item) => item.value) || []}
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
            disableEdit={!row.original.canShelf}
          />
        ),
      }),
      columnHelper.accessor("shelfToDeviceSeries", {
        id: "shelfToDeviceSeries",
        header: "已上架于设备系列",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfToDeviceSeries"
            editorProps={{
              options: deviceSeriesOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择设备系列",
              searchAble: true,
            }}
            dataFieldName="shelfToDeviceSeries"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.shelfToDeviceSeries}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacterWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={
              row.original.shelfToDeviceSeries.map((item) => item.value) || []
            }
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
            disableEdit={!row.original.canShelf}
          />
        ),
      }),
      columnHelper.accessor("shelfByVoices", {
        id: "shelfByVoices",
        header: "已配置声音",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfByVoices"
            editorProps={{
              options: voiceOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择声音",
              searchAble: true,
            }}
            dataFieldName="shelfByVoices"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.shelfByVoices}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacterWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={row.original.shelfByVoices.map((item) => item.value) || []}
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
          />
        ),
      }),
      columnHelper.accessor("shelfByChatTopics", {
        id: "shelfByChatTopics",
        header: "已配置聊天主题",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["config-info"], inlineEditing: true },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="shelfByChatTopics"
            editorProps={{
              options: chatTopicOptions,
              classNames: "w-full",
              multiple: true,
              placeholder: "请选择聊天主题",
              searchAble: true,
            }}
            dataFieldName="shelfByChatTopics"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.shelfByChatTopics}
            table={table}
            updateField={({ columnId, value }) =>
              handleUpdateCharacterWithAccessPolicy(
                row.original.id,
                columnId,
                value,
              )
            }
            value={
              row.original.shelfByChatTopics.map((item) => item.value) || []
            }
            valueTransformForTable={(val: unknown) => {
              if (Array.isArray(val)) {
                return val.map((val: unknown) => ({
                  value: val,
                }));
              }
              return val;
            }}
          />
        ),
      }),
      columnHelper.display({
        id: "actions",
        header: "操作",
        meta: { fixed: "right", tabs: ["base-info"] },
        cell: ({ row }) => {
          const actions: TableAction<Character>[] = [
            // {
            //   type: "button",
            //   label: "上架于 APP",
            //   icon: ShoppingCart,
            //   permissions: [permissions.dce.shelf],
            //   handler: (character: Character) =>
            //     handleShowShelfDrawer(true, character),
            // },
            {
              type: "button",
              label: "删除",
              icon: Trash2,
              className: "text-error/70! hover:bg-error/5!",
              permissions: [permissions.dce.delete],
              handler: () => {
                handleDelete(row.original);
              },
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
      columnHelper.display({
        id: "trigger-info-actions",
        header: "操作",
        meta: { fixed: "right", tabs: ["trigger-info"] },
        cell: ({ row }) => {
          const actions: TableAction<Character>[] = [
            {
              type: "button",
              label: "查看",
              icon: Eye,
              permissions: [permissions.dce.view],
              handler: (character: Character) => {
                setCharacter(character);
                setOpenDrawer("trigger");
              },
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
      columnHelper.display({
        id: "figurine-info-actions",
        header: "操作",
        minSize: 120,
        maxSize: 120,
        meta: { fixed: "right", tabs: ["figurine-info"] },
        cell: ({ row }) => {
          const actions: TableAction<Character>[] = [
            {
              type: "button",
              label: "查看",
              icon: Eye,
              permissions: [permissions.dce.view],
              handler: (character: Character) => {
                setCharacter(character);
                setOpenDrawer("figurine");
              },
            },
          ];
          return <TableActions actions={actions} data={row.original} />;
        },
      }),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intended
    [tagOptions, labelOptions, tunedLlmOptionsForEdit, voiceOptions, canEdit],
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
