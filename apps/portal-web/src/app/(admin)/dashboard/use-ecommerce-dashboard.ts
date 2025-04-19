'use client';

import { useMemo, useState } from 'react';

import { toggleItem } from '@repo/ts-utils/helpers';

import type {
  IEcommerceDashboardData,
  IEcommerceDashboardOrder,
  IEcommerceDashboardRevenueDuration,
} from '@/app/(admin)/dashboard/ecommerce-types';
import { createHookedContext } from '@/hooks/create-hooked-context';

const useHook = ({ data }: { data: IEcommerceDashboardData }) => {
  const {
    orders,
    counters,
    recentMessages,
    topCountries,
    customerInteractions,
    overviewStats,
  } = data;
  const [overviewDuration, setOverviewDuration] =
    useState<IEcommerceDashboardRevenueDuration>('year');
  const [orderTableSelected, setOrderTableSelected] = useState<
    IEcommerceDashboardOrder['id'][]
  >([]);

  const onOrderTableSelection = (id: IEcommerceDashboardOrder['id']) => {
    setOrderTableSelected([...toggleItem(orderTableSelected, id)]);
  };

  const onOrderTableAllSelection = () => {
    if (orderTableSelectionState === 'all') {
      setOrderTableSelected([]);
    } else {
      setOrderTableSelected(data.orders.map((order) => order.id));
    }
  };

  const orderTableSelectionState: 'none' | 'all' | 'indeterminate' =
    useMemo(() => {
      if (orderTableSelected.length === 0) return 'none';
      if (orderTableSelected.length === orders.length) {
        return 'all';
      }
      return 'indeterminate';
      // eslint-disable-next-line react-hooks/exhaustive-deps -- 模板遗留问题，暂时忽略
    }, [orderTableSelected]);

  const overviewStat = useMemo(
    () => overviewStats[overviewDuration],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 模板遗留问题，暂时忽略
    [overviewDuration],
  );

  return {
    orderTableSelected,
    orderTableSelectionState,
    counters,
    orders,
    customerInteractions,
    recentMessages,
    overviewStat,
    overviewDuration,
    topCountries,
    setOverviewDuration,
    onOrderTableSelection,
    onOrderTableAllSelection,
  };
};

const [useEcommerceDashboard, EcommerceDashboardProvider] =
  createHookedContext(useHook);
export { EcommerceDashboardProvider, useEcommerceDashboard };
