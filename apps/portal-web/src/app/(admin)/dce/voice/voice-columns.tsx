'use client';

import { Button } from '@repo/ui/button';
import type { UpdateFieldDto } from '@repo/ui/data-table';
import {
  createColumnHelper,
  EditableCellInput,
  EditableCellSelect,
  EditableCellTextarea,
} from '@repo/ui/data-table';
import { Trash } from '@repo/ui/icons';

import { EditableCellUploadWithResource } from '@/components/upload-with-resource/editable-cell-upload';
import type { Voice } from '@/features/voice';

import { editVoiceSchema } from './schema';

const columnHelper = createColumnHelper<Voice>();
export const getVoiceColumns = ({
  handleUpdate,
  ttsModelOptions,
  onDelete,
  canDelete,
}: {
  handleUpdate: (props: UpdateFieldDto) => void;
  ttsModelOptions: { label: string; value: string }[];
  onDelete: (id: string) => void;
  canDelete: boolean;
}) => [
  columnHelper.accessor('name', {
    header: '声音名称',
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="name"
        rowIndex={row.index}
        schema={editVoiceSchema.shape.name}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor('voicer', {
    header: '声音作者',
    cell: ({ cell, row }) => (
      <EditableCellInput
        columnId="voicer"
        rowIndex={row.index}
        schema={editVoiceSchema.shape.voicer}
        updateField={handleUpdate}
        value={cell.getValue()}
      />
    ),
  }),
  columnHelper.accessor('avatar', {
    header: '作者头像',
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={['image/']}
        columnId="avatar"
        editorProps={{
          defaultFiles: row.original.avatar ? [row.original.avatar] : [],
          multiple: false,
          maxFiles: 1,
          dir: 'portal/voice',
        }}
        rowIndex={row.index}
        schema={editVoiceSchema.shape.avatar}
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor('ttsModel.name', {
    header: '声音模型',
    cell: ({ row }) => (
      <EditableCellSelect
        columnId="ttsModelId"
        editorProps={{
          options: ttsModelOptions,
          className: 'w-full !min-w-24',
        }}
        rowIndex={row.index}
        schema={editVoiceSchema.shape.ttsModelId}
        updateField={handleUpdate}
        value={row.original.ttsModel.id}
      />
    ),
  }),
  columnHelper.accessor('parameter', {
    header: '参数配置',
    cell: ({ row, getValue }) => (
      <EditableCellTextarea
        columnId="parameter"
        rowIndex={row.index}
        schema={editVoiceSchema.shape.parameter}
        title="参数配置"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor('showcase', {
    header: '演示文本',
    size: 250,
    cell: ({ row, getValue }) => (
      <EditableCellTextarea
        columnId="showcase"
        editTrigger="text"
        rowIndex={row.index}
        schema={editVoiceSchema.shape.showcase}
        title="演示文本"
        updateField={handleUpdate}
        value={getValue()}
      />
    ),
  }),
  columnHelper.accessor('showcaseAudio', {
    header: '演示URL',
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={['audio/']}
        columnId="showcaseAudio"
        editorProps={{
          accept: 'audio/*',
          defaultFiles: row.original.showcaseAudio
            ? [row.original.showcaseAudio]
            : undefined,
          multiple: false,
          maxFiles: 1,
          dir: 'portal/voice',
        }}
        rowIndex={row.index}
        schema={editVoiceSchema.shape.showcaseAudio}
        updateField={handleUpdate}
      />
    ),
  }),
  columnHelper.accessor('originalVoice', {
    header: '原语音',
    cell: ({ row }) => (
      <EditableCellUploadWithResource
        allowedResourceTypes={['audio/']}
        columnId="originalVoice"
        editorProps={{
          accept: 'audio/*',
          defaultFiles: row.original.originalVoice
            ? [row.original.originalVoice]
            : undefined,
          multiple: false,
          maxFiles: 1,
          dir: 'portal/voice',
        }}
        rowIndex={row.index}
        schema={editVoiceSchema.shape.originalVoice}
        updateField={handleUpdate}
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
