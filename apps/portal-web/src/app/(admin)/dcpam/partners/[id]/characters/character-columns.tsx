import { Badge } from '@repo/ui/badge';
import { createColumnHelper } from '@repo/ui/data-table';
import { Square, SquareCheck } from '@repo/ui/icons';
import Image from 'next/image';

import type { CharacterWithAccessPolicy } from '@/features/character';

const columnHelper = createColumnHelper<CharacterWithAccessPolicy>();
interface CharacterColumnsProps {
  onShowDetail: (character: CharacterWithAccessPolicy) => void;
  onSetPolicy?: (character: CharacterWithAccessPolicy) => void;
  isDisabled?: boolean;
}

export const getCharacterColumns = ({
  onShowDetail,
  onSetPolicy,
  isDisabled,
}: CharacterColumnsProps) => {
  return [
    columnHelper.accessor('id', {
      header: '角色 ID',
      cell: ({ row }) => (
        <div
          className="inline-flex w-fit text-primary cursor-pointer"
          onClick={() => {
            onShowDetail(row.original);
          }}
        >
          {row.original.id.slice(-6)}
        </div>
      ),
    }),
    columnHelper.accessor('name', {
      header: '角色',
      cell: ({ row }) => (
        <div className="inline-flex justify-center items-center gap-[10px] text-[14px] leading-6">
          <Image
            alt="avatar"
            height={24}
            src={row.original.avatar ?? ''}
            width={24}
          />
          <span>{row.original.name}</span>
        </div>
      ),
    }),
    columnHelper.accessor('tags', {
      header: '角色标签',
      cell: ({ row }) => {
        const tags = row.original.tags;
        return (
          <div className="flex gap-3 flex-wrap w-80">
            {tags?.map((tag, index) => (
              <Badge
                className="!text-base-content/80"
                key={`role-${index + 1}`}
                size="md"
              >
                {tag.name}
              </Badge>
            ))}
          </div>
        );
      },
    }),
    columnHelper.accessor('tunedLLM', {
      header: '预训练大模型',
      cell: ({ row }) => row.original.name,
    }),
    columnHelper.accessor('voice', {
      header: '声音资源',
      cell: ({ row }) => row.original.name,
    }),
    columnHelper.accessor('deviceNum', {
      header: '绑定虚拟设备数',
    }),
    columnHelper.accessor('accessPolicy', {
      header: '已上架',
      cell: ({ row }) => (
        <div
          className={isDisabled ? 'cursor-not-allowed opacity-20' : ''}
          onClick={() => {
            onSetPolicy?.(row.original);
          }}
        >
          {row.original.accessPolicy ? (
            <SquareCheck size={24} />
          ) : (
            <Square size={24} />
          )}
        </div>
      ),
    }),
  ];
};
