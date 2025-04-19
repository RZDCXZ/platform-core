'use client';

import { useEffect, useState } from 'react';

import { usePathname, useRouter } from 'next/navigation';

import { listDevice } from '@/features/device';
import { SerialNumber } from '@/features/sn';
import { createHookedContext } from '@/hooks/create-hooked-context';
import { routes } from '@/lib/routes';

// 历史记录存储键
const HISTORY_STORAGE_KEY = 'snLookupMenuHistory';

// 历史记录类型
interface HistoryStorage {
  sn: string[];
  order: string[];
}

const useHook = () => {
  const router = useRouter();
  const pathname = usePathname();

  // 判断菜单项是否激活
  const isMenuActive = (url: string) => pathname === url;

  // 判断历史项是否激活
  const isSnHistoryActive = (sn: string) => {
    return (
      pathname === routes.apps.snLookup.sn.baseInfo.path(sn) ||
      pathname === routes.apps.snLookup.sn.log.path(sn)
    );
  };

  const isOrderHistoryActive = (order: string) => {
    return pathname.startsWith(routes.apps.snLookup.order.snList.path(order));
  };

  // 历史记录状态
  const [snHistory, setSnHistory] = useState<string[]>([]);
  const [orderHistory, setOrderHistory] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 从本地存储加载历史记录
  useEffect(() => {
    const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (savedHistory) {
      const parsed = JSON.parse(savedHistory) as HistoryStorage;
      setSnHistory(parsed.sn);
      setOrderHistory(parsed.order);
    }

    setIsLoaded(true);
  }, []);

  // 保存历史记录到本地存储
  const saveHistory = (snList: string[], orderList: string[]) => {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify({ sn: snList, order: orderList }),
    );
  };

  // 添加SN历史记录
  const addSnHistory = (sn: string) => {
    setSnHistory((prev) => {
      // 如果已存在，先移除它
      const filtered = prev.filter((item) => item !== sn);
      // 添加到末尾
      const updated = [...filtered, sn];
      // 限制最多10条记录
      const limited = updated.slice(-10);

      saveHistory(limited, orderHistory);
      return limited;
    });
  };

  // 添加订单历史记录
  const addOrderHistory = (order: string) => {
    setOrderHistory((prev) => {
      // 如果已存在，先移除它
      const filtered = prev.filter((item) => item !== order);
      // 添加到末尾
      const updated = [...filtered, order];
      // 限制最多10条记录
      const limited = updated.slice(-10);

      saveHistory(snHistory, limited);
      return limited;
    });
  };

  // 移除SN历史记录
  const removeSnHistory = (sn: string) => {
    setSnHistory((prev) => {
      const filtered = prev.filter((item) => item !== sn);

      saveHistory(filtered, orderHistory);

      return filtered;
    });
    if (isSnHistoryActive(sn)) {
      router.push(routes.apps.snLookup.sn.index.path);
    }
  };

  // 移除订单历史记录
  const removeOrderHistory = (order: string) => {
    setOrderHistory((prev) => {
      const filtered = prev.filter((item) => item !== order);

      saveHistory(snHistory, filtered);

      return filtered;
    });
    if (isOrderHistoryActive(order)) {
      router.push(routes.apps.snLookup.order.index.path);
    }
  };

  // 处理SN搜索
  const handleHistoricalSearchSn = (sn: string) => {
    try {
      SerialNumber.decodeSn(sn);
      addSnHistory(sn);
      router.push(routes.apps.snLookup.sn.baseInfo.path(sn));
    } catch (error) {
      throw new Error('设备 SN 格式错误');
    }
  };

  // 处理订单搜索
  const handleHistoricalSearchSalesOrderNo = async (orderNo: string) => {
    const data = await listDevice({ salesOrderNo: [orderNo] });
    if (data.result.length === 0) {
      throw new Error('该订单号不存在');
    }
    addOrderHistory(orderNo);
    router.push(routes.apps.snLookup.order.snList.path(orderNo));
  };

  return {
    isLoaded,
    snHistory,
    orderHistory,
    addSnHistory,
    addOrderHistory,
    removeSnHistory,
    removeOrderHistory,
    handleHistoricalSearchSn,
    handleHistoricalSearchSalesOrderNo,
    isMenuActive,
    isSnHistoryActive,
    isOrderHistoryActive,
  };
};

const [useSnLookup, SnLookupProvider] = createHookedContext(useHook);
export { SnLookupProvider, useSnLookup };
