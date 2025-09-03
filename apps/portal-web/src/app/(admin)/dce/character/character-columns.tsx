"use client";

import { Eye, ShoppingCart, Trash2 } from "lucide-react";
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
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { Character } from "@/features/character";
import { genderOptions, typeOptions } from "@/features/character/dto";
import { PresetLabelKey } from "@/features/resource-label";
import { usePermission } from "@/hooks/use-permission";
import { permissions } from "@/lib/route";

import { AuthorInfoEditCell } from "./author-edit-cell";
import { editCharacterSchema } from "./schema";
import { useCharacter } from "./use-character";

const columnHelper = createColumnHelper<Character>();

export const useCharacterColumns = () => {
  const {
    currentTab,
    handleUpdateCharacter,
    showDeleteConfirm,
    handleShowShelfDrawer,
    tagOptions,
    labelOptions,
    tunedLlmOptions,
    voiceOptions,
    setCharacter,
    setOpenDrawer,
  } = useCharacter();

  const { hasPermission: canEdit } = usePermission({
    requiredPermissions: [permissions.dce.edit],
  });

  const columns = useMemo(
    () => [
      columnHelper.accessor("name", {
        id: "name",
        header: "角色名称",
        meta: {
          fixed: "left",
          tabs: ["base-info", "tech-info", "trigger-info", "figurine-info"],
        },
        maxSize: 480,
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
          <MediaAssetPreview assets={row.original.mediaAssets?.avatar} />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "advertise-avatar-preview",
        header: "广告头像",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview
            assets={row.original.mediaAssets?.advertiseAvatar}
          />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "portrait-preview",
        header: "肖像图",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview assets={row.original.mediaAssets?.portrait} />
        ),
      }),
      columnHelper.accessor("mediaAssets", {
        id: "background-preview",
        header: "背景",
        meta: { tabs: ["base-info"] },
        cell: ({ row }) => (
          <MediaAssetPreview assets={row.original.mediaAssets?.background} />
        ),
      }),
      ...(canEdit
        ? [
            columnHelper.accessor("mediaAssets", {
              id: "media-assets",
              header: "多媒体资源",
              meta: { tabs: ["base-info"] },
              cell: ({ row, table }) => {
                const mediaAssets = [
                  {
                    label: "头像",
                    field: "avatar",
                    mediaAssets: row.original.mediaAssets?.avatar || {},
                    presetLabelKeys: [PresetLabelKey.CHARACTER_AVATAR],
                  },
                  {
                    label: "广告头像",
                    field: "advertiseAvatar",
                    mediaAssets:
                      row.original.mediaAssets?.advertiseAvatar || {},
                    presetLabelKeys: [PresetLabelKey.CHARACTER_AD_AVATAR],
                  },
                  {
                    label: "肖像图",
                    field: "portrait",
                    mediaAssets: row.original.mediaAssets?.portrait || {},
                    presetLabelKeys: [PresetLabelKey.CHARACTER_PORTRAIT_PHOTO],
                  },
                  {
                    label: "背景",
                    field: "background",
                    mediaAssets: row.original.mediaAssets?.background || {},
                    presetLabelKeys: [PresetLabelKey.CHARACTER_BACKGROUND],
                  },
                ];

                return (
                  <MediaAssetsEditCell
                    dir="portal/character"
                    mediaAssets={mediaAssets}
                    id={row.original.id}
                    row={row}
                    table={table}
                    hideView
                    onUpdate={(data) => {
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any -- 这里受到返回值的问题，只能是 any
                      const norm = (v: any) =>
                        v == null || v === "" ? null : v;
                      // 提取头像和肖像图URL，优先级：gif > image
                      const avatarUrl =
                        data.mediaAssets?.avatar?.gif?.url ||
                        data.mediaAssets?.avatar?.image?.url ||
                        null;
                      const portraitUrl =
                        data.mediaAssets?.portrait?.gif?.url ||
                        data.mediaAssets?.portrait?.image?.url ||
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
                        mediaAssets: data.mediaAssets,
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
        meta: { tabs: ["base-info"] },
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
        meta: { tabs: ["base-info"] },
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
        meta: { tabs: ["base-info"] },
        maxSize: 480,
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
        meta: { tabs: ["base-info"] },
        maxSize: 120,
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
        maxSize: 120,
        meta: { tabs: ["base-info"] },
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
        meta: { tabs: ["base-info"] },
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
        maxSize: 480,
        meta: { tabs: ["base-info"] },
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
        meta: { tabs: ["base-info"] },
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
            title="角色介绍"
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
            title="角色故事"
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
          />
        ),
      }),
      columnHelper.accessor("voice", {
        id: "voice",
        header: "声音资源",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"] },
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
      columnHelper.accessor("prompt", {
        id: "prompt",
        header: "提示词",
        meta: { tabs: ["tech-info"] },
        cell: ({ row, getValue, table }) => (
          <EditableCellTextarea
            columnId="prompt"
            rowIndex={row.index}
            schema={editCharacterSchema.shape.prompt}
            title="提示词"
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
          />
        ),
      }),
      columnHelper.accessor("tunedLLM", {
        id: "tuned-llm",
        header: "预训练大模型",
        minSize: 400,
        maxSize: 400,
        meta: { tabs: ["tech-info"] },
        cell: ({ row, table }) => (
          <EditableCellCombobox
            columnId="tunedLLMId"
            dataFieldName="tunedLLM"
            editorProps={{
              options: tunedLlmOptions,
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
      columnHelper.display({
        id: "actions",
        header: "操作",
        meta: { fixed: "right", tabs: ["base-info"] },
        cell: ({ row }) => {
          const actions: TableAction<Character>[] = [
            {
              type: "button",
              label: "上架于 APP",
              icon: ShoppingCart,
              permissions: [permissions.dce.shelf],
              handler: (character: Character) =>
                handleShowShelfDrawer(true, character),
            },
            {
              type: "button",
              label: "删除",
              icon: Trash2,
              className: "text-error/70! hover:bg-error/5!",
              permissions: [permissions.dce.delete],
              handler: (character: Character) => showDeleteConfirm(character),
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
    [tagOptions, labelOptions, tunedLlmOptions, voiceOptions, canEdit],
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
