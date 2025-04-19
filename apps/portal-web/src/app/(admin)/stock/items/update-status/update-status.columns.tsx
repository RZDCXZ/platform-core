'use client';

import type { BatchModalColumn } from '@/components/batch-action-modal';

import type { UpdateStatusDto } from './use-update-status';

export const updateStatusColumns: BatchModalColumn<UpdateStatusDto>[] = [
  {
    accessorKey: 'sn',
    header: '设备 SN',
  },
  {
    accessorKey: 'actionTime',
    header: '操作时间',
  },
  {
    id: 'salesStatus',
    header: '状态',
    isStatusColumn: true,
  },
];
