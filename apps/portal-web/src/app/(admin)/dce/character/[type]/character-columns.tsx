'use client';

import { Button } from '@repo/ui/button';
import type { UpdateFieldDto } from '@repo/ui/data-table';
import {
  createColumnHelper,
  EditableCellColorPicker,
  EditableCellInput,
  EditableCellSelect,
  EditableCellTextarea,
} from '@repo/ui/data-table';
import { Trash } from '@repo/ui/icons';

import { EditableCellUploadWithResource } from '@/components/upload-with-resource/editable-cell-upload';
import { MediaAssetsEditCell } from '@/components/upload-with-resource/media-assets-edit-cell';
import type { Character } from '@/features/character';

import { AuthorInfoEditCell } from './author-edit-cell';
import {
  editCharacterBaseInfoSchema,
  editCharacterTechInfoSchema,
  editCharacterMediaAssetsSchema,
} from './schema';
import { genderOptions } from './type';

const columnHelper = createColumnHelper<Character>();

export const getBaseInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  seriesOptions,
  tagOptions,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  seriesOptions: { label: string; value: number }[];
  tagOptions: { label: string; value: string }[];
}) => [
  columnHelper.accessor('name', {
    header: '角色名称',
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
  columnHelper.accessor('avatar', {
    header: '角色头像',
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={['image/']}
        columnId="avatar"
        editorProps={{
          accept: 'image/*',
          defaultFiles: row.original.avatar ? [row.original.avatar] : [],
          multiple: false,
          maxFiles: 1,
          dir: 'portal/character',
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.avatar}
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor('portraitPhotoUrl', {
    header: '肖像图',
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={['image/']}
        columnId="portraitPhotoUrl"
        editorProps={{
          accept: 'image/*',
          defaultFiles: row.original.portraitPhotoUrl
            ? [row.original.portraitPhotoUrl]
            : [],
          multiple: false,
          maxFiles: 1,
          dir: 'portal/character',
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.portraitPhotoUrl}
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor('series', {
    header: '系列',
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="series"
        editorProps={{
          options: seriesOptions,
          className: 'w-full !min-w-24',
          isMulti: true,
          menuPosition: 'fixed',
          onlyNumbers: true,
          placeholder: '请选择系列',
        }}
        renderType="text"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.series}
        updateField={handleUpdate}
        value={row.original.series}
      />
    ),
  }),
  columnHelper.accessor('gender', {
    header: '角色性别',
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="gender"
        editorProps={{
          options: genderOptions,
          className: 'w-full !min-w-24',
          placeholder: '请选择角色性别',
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.gender}
        updateField={handleUpdate}
        value={row.original.gender}
      />
    ),
  }),
  columnHelper.accessor('age', {
    header: '角色年龄',
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="age"
        editorProps={{
          className: 'w-full !min-w-24',
        }}
        onlyNumber
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.age}
        updateField={handleUpdate}
        value={cell.getValue() || ''}
      />
    ),
  }),
  columnHelper.accessor('keywords', {
    header: '搜索关键字',
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="keywords"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.keywords}
        updateField={handleUpdate}
        value={cell.getValue() || ''}
      />
    ),
  }),
  columnHelper.accessor('tags', {
    header: '角色标签',
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="tagIds"
        editorProps={{
          options: tagOptions,
          className: 'w-full !min-w-24',
          isMulti: true,
          placeholder: '请选择标签',
        }}
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.tagIds}
        updateField={handleUpdate}
        value={row.original.tags?.map((tag) => tag.id) || []}
      />
    ),
  }),
  columnHelper.accessor('bgColor', {
    header: '背景色',
    cell: ({ row, getValue }) => (
      <EditableCellColorPicker
        columnId="bgColor"
        rowIndex={row.index}
        schema={editCharacterBaseInfoSchema.shape.bgColor}
        updateField={handleUpdate}
        value={getValue() || ''}
      />
    ),
  }),
  columnHelper.accessor('intro', {
    header: '角色介绍',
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
  columnHelper.accessor('story', {
    header: '角色故事',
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
  columnHelper.accessor('animator', {
    header: '作者信息',
    cell: ({ row }) => (
      <AuthorInfoEditCell
        animator={row.original.animator}
        designer={row.original.designer}
        id={row.original.id}
      />
    ),
  }),
  columnHelper.accessor('mediaAssets', {
    header: '多媒体资源',
    cell: ({ row }) => {
      // 定义媒体资源字段(展示的行)
      const mediaAssetFields = [
        { type: '头像', field: 'avatar' },
        { type: '广告头像', field: 'advertiseAvatar' },
        { type: '肖像图', field: 'portrait' },
        { type: '背景', field: 'background' },
      ];

      return (
        <MediaAssetsEditCell
          dir="portal/character"
          fields={mediaAssetFields}
          id={row.original.id}
          mediaAssets={row.original.mediaAssets}
          onUpdate={(data) => {
            handleUpdate({
              rowIndex: row.index,
              columnId: 'mediaAssets',
              value: data.mediaAssets,
            });
          }}
          schema={editCharacterMediaAssetsSchema}
        />
      );
    },
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: 'actions',
          header: '操作',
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

export const getTechInfoColumns = ({
  handleUpdate,
  onDelete,
  canDelete,
  tunedLlmOptions,
  voiceOptions,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  onDelete: (id: string) => void;
  canDelete: boolean;
  tunedLlmOptions: { label: string; value: string }[];
  voiceOptions: { label: string; value: string }[];
}) => [
  columnHelper.accessor('name', {
    header: '角色名称',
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
  columnHelper.accessor('voice', {
    header: '声音资源',
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="voiceId"
        editorProps={{
          options: voiceOptions,
          className: 'w-full !min-w-24',
          placeholder: '请选择声音',
        }}
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.voiceId}
        updateField={handleUpdate}
        value={row.original.voice?.id}
      />
    ),
  }),
  columnHelper.accessor('prompt', {
    header: '提示词',
    cell: ({ row, getValue }) => (
      <EditableCellTextarea
        columnId="prompt"
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.prompt}
        title="提示词"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor('tunedLLM', {
    header: '预训练大模型',
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="tunedLLMId"
        editorProps={{
          options: tunedLlmOptions,
          className: 'w-full !min-w-24',
          placeholder: '请选择预训练大模型',
        }}
        rowIndex={row.index}
        schema={editCharacterTechInfoSchema.shape.tunedLLMId}
        updateField={handleUpdate}
        value={row.original.tunedLLM?.id}
      />
    ),
  }),
  ...(canDelete
    ? [
        columnHelper.display({
          id: 'actions',
          header: '操作',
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
