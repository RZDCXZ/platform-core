'use client';

import type { ColumnDef } from '@repo/ui/data-table';

import type { Store } from '@/features/partner';
import type { Reseller } from '@/features/reseller';

export const getPortalStoreListColumns = (
  resellers: Reseller[],
): ColumnDef<Store>[] => {
  return [
    {
      accessorKey: 'name',
      header: '店铺名',
      cell: ({ row }) => <div>{row.original.name}</div>,
    },
    {
      accessorKey: 'reseller',
      header: '经销商',
      cell: ({ row }) => {
        const reseller = resellers.find(
          (item) => item.id === row.original.reseller,
        );
        return <div>{reseller?.name}</div>;
      },
    },
    {
      accessorKey: 'outboundType',
      header: '销售类型',
      cell: ({ row }) =>
        row.original.outboundType === 'RETAIL' ? '零售' : '批发',
    },
  ];
};
