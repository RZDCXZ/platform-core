"use client";

import { Button } from "@repo/ui/button";
import type { UpdateFieldDto } from "@repo/ui/data-table";
import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  EditableCellSelect,
  EditableCellTextarea,
} from "@repo/ui/data-table";
import { Trash } from "@repo/ui/icons";

import { EditableCellUploadWithResource } from "@/components/upload-with-resource/editable-cell-upload";
import { MediaAssetsEditCell } from "@/components/upload-with-resource/media-assets-edit-cell";
import type { Character } from "@/features/character";

import { AuthorInfoEditCell } from "./author-edit-cell";
import { editCharacterBaseInfoSchema } from "../schema";

const columnHelper = createColumnHelper<Character>();

export const getBaseInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  seriesOptions,
  tagOptions,
  genderOptions,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  seriesOptions: { label: string; value: number }[];
  tagOptions: { label: string; value: string }[];
  genderOptions: { label: string; value: string }[];
}) => [
  columnHelper.accessor("name", {
    header: "角色名称",
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.name}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor("avatar", {
    header: "角色头像",
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        columnId="avatar"
        editorProps={{
          accept: "image/*",
          defaultFiles: row.original.avatar ? [row.original.avatar] : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/character",
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.avatar}
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor("portraitPhotoUrl", {
    header: "肖像图",
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={["image/"]}
        columnId="portraitPhotoUrl"
        editorProps={{
          accept: "image/*",
          defaultFiles: row.original.portraitPhotoUrl
            ? [row.original.portraitPhotoUrl]
            : [],
          multiple: false,
          maxFiles: 1,
          dir: "portal/character",
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.portraitPhotoUrl}
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor("series", {
    header: "系列",
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="series"
        editorProps={{
          options: seriesOptions,
          canCreate: true,
          className: "w-full !min-w-24",
          isMulti: true,
          menuPosition: "fixed",
          onlyNumbers: true,
          placeholder: "请选择系列",
        }}
        renderType="text"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.series}
        updateField={handleUpdate}
        value={row.original.series}
      />
    ),
  }),
  columnHelper.accessor("gender", {
    header: "角色性别",
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="gender"
        editorProps={{
          options: genderOptions,
          className: "w-full !min-w-24",
          placeholder: "请选择角色性别",
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.gender}
        updateField={handleUpdate}
        value={row.original.gender}
      />
    ),
  }),
  columnHelper.accessor("age", {
    header: "角色年龄",
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="age"
        editorProps={{
          className: "w-full !min-w-24",
        }}
        onlyNumber
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.age}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("genderString", {
    header: "自定义性别",
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="genderString"
        editorProps={{
          className: "w-full !min-w-24",
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.genderString}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("ageString", {
    header: "自定义年龄",
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="ageString"
        editorProps={{
          className: "w-full !min-w-24",
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.ageString}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("keywords", {
    header: "搜索关键字",
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="keywords"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.keywords}
        updateField={handleUpdate}
        value={cell.getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("tags", {
    header: "角色标签",
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="tagIds"
        editorProps={{
          options: tagOptions,
          className: "w-full !min-w-24",
          isMulti: true,
          placeholder: "请选择标签",
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.tagIds}
        updateField={handleUpdate}
        value={row.original.tags?.map((tag) => tag.id) || []}
      />
    ),
  }),
  columnHelper.accessor("bgColor", {
    header: "背景色",
    cell: ({ row, getValue }) => (
      <EditableCellColorPicker
        columnId="bgColor"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.bgColor}
        updateField={handleUpdate}
        value={getValue() || ""}
      />
    ),
  }),
  columnHelper.accessor("intro", {
    header: "角色介绍",
    cell: ({ row, getValue }) => (
      <EditableCellTextarea
        columnId="intro"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.intro}
        title="角色介绍"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("story", {
    header: "角色故事",
    cell: ({ row, getValue }) => (
      <EditableCellTextarea
        columnId="story"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.story}
        title="角色故事"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor("animator", {
    header: "作者信息",
    cell: ({ row }) => (
      <AuthorInfoEditCell
        animator={row.original.animator}
        designer={row.original.designer}
        id={row.original.id}
      />
    ),
  }),
  columnHelper.accessor("mediaAssets", {
    header: "多媒体资源",
    cell: ({ row }) => {
      const mediaAssets = [
        {
          label: "头像",
          field: "avatar",
          mediaAssets: row.original.mediaAssets?.avatar || {},
        },
        {
          label: "广告头像",
          field: "advertiseAvatar",
          mediaAssets: row.original.mediaAssets?.advertiseAvatar || {},
        },
        {
          label: "肖像图",
          field: "portrait",
          mediaAssets: row.original.mediaAssets?.portrait || {},
        },
        {
          label: "背景",
          field: "background",
          mediaAssets: row.original.mediaAssets?.background || {},
        },
      ];

      return (
        <MediaAssetsEditCell
          dir="portal/character"
          mediaAssets={mediaAssets}
          id={row.original.id}
          onUpdate={(data) => {
            handleUpdate({
              rowIndex: row.index,
              columnId: "mediaAssets",
              value: data.mediaAssets,
            });
          }}
        />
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
