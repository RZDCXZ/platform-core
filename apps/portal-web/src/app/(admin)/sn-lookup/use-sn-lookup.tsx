"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { settings } from "@/config";
import { useAuthContext } from "@/contexts/auth";
import { listDevice } from "@/features/device";
import { SerialNumber } from "@/features/sn";
import { listUsers } from "@/features/user";
import { createHookedContext } from "@/hooks/create-hooked-context";
import { checkPermission, permissions, routes } from "@/lib/route";

import { getDeviceGiftCardByCode, getFigurineCardByCode } from "./action";

// 历史记录存储键
const HISTORY_STORAGE_KEY = "snLookupMenuHistory";

// 历史记录类型
interface HistoryStorage {
  sn: string[];
  order: string[];
  deviceGiftCardCode: string[];
  account: { phone: string; id: string }[];
  figurineCardCode: string[];
}

const useHook = () => {
  const router = useRouter();
  const pathname = usePathname();
  const { state } = useAuthContext();

  // 权限检查
  const hasViewAccountPermission = checkPermission({
    requiredPermissions: [permissions.sn.viewAccount],
    userPermissions: state.user?.permissions || [],
    matchAll: false,
  });

  // 判断菜单项是否激活
  const isMenuActive = (url: string) => pathname === url;

  // 判断历史项是否激活
  const isSnHistoryActive = (sn: string) =>
    pathname === routes.apps.snLookup.sn.baseInfo.path(sn) ||
    pathname === routes.apps.snLookup.sn.log.path(sn);

  const isOrderHistoryActive = (order: string) =>
    pathname?.startsWith(routes.apps.snLookup.order.snList.path(order)) ||
    false;

  const isDeviceGiftCardHistoryActive = (deviceGiftCardCode: string) =>
    pathname ===
    routes.apps.snLookup.deviceGiftCard.baseInfo.path(deviceGiftCardCode);

  const isAccountHistoryActive = (account: { phone: string; id: string }) =>
    pathname?.startsWith(
      routes.apps.snLookup.account.baseInfo.path(account.id),
    ) ||
    pathname?.startsWith(routes.apps.snLookup.account.log.path(account.id));

  const isFigurineCardHistoryActive = (figurineCardCode: string) =>
    pathname ===
    routes.apps.snLookup.figurineCard.baseInfo.path(figurineCardCode);
  // 历史记录状态
  const [snHistory, setSnHistory] = useState<string[]>([]);
  const [orderHistory, setOrderHistory] = useState<string[]>([]);
  const [deviceGiftCardHistory, setDeviceGiftCardHistory] = useState<string[]>(
    [],
  );
  const [accountHistory, setAccountHistory] = useState<
    { phone: string; id: string }[]
  >([]);
  const [figurineCardCodeHistory, setFigurineCardCodeHistory] = useState<
    string[]
  >([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // 从本地存储加载历史记录
  useEffect(() => {
    const savedHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (savedHistory) {
      const parsed = JSON.parse(savedHistory) as HistoryStorage;
      setSnHistory(parsed.sn);
      setOrderHistory(parsed.order);
      setDeviceGiftCardHistory(parsed.deviceGiftCardCode);
      setAccountHistory(parsed.account);
      setFigurineCardCodeHistory(parsed.figurineCardCode);
    }

    setIsLoaded(true);
  }, []);

  // 保存历史记录到本地存储
  const saveHistory = (
    snList: string[],
    orderList: string[],
    deviceGiftCardCodeList: string[],
    accountList: { phone: string; id: string }[],
    figurineCardCodeList: string[],
  ) => {
    localStorage.setItem(
      HISTORY_STORAGE_KEY,
      JSON.stringify({
        sn: snList,
        order: orderList,
        deviceGiftCardCode: deviceGiftCardCodeList,
        account: accountList,
        figurineCardCode: figurineCardCodeList,
      }),
    );
  };

  // 添加SN历史记录
  const addSnHistory = (sn: string) => {
    setSnHistory((prev) => {
      // 如果已存在，先移除它
      const filtered = prev?.filter((item) => item !== sn) || [];
      // 添加到末尾
      const updated = [...filtered, sn];
      // 限制最多10条记录
      const limited = updated.slice(-10);

      saveHistory(
        limited,
        orderHistory,
        deviceGiftCardHistory,
        accountHistory,
        figurineCardCodeHistory,
      );
      return limited;
    });
  };

  // 添加订单历史记录
  const addOrderHistory = (order: string) => {
    setOrderHistory((prev) => {
      // 如果已存在，先移除它
      const filtered = prev?.filter((item) => item !== order) || [];
      // 添加到末尾
      const updated = [...filtered, order];
      // 限制最多10条记录
      const limited = updated.slice(-10);

      saveHistory(
        snHistory,
        limited,
        deviceGiftCardHistory,
        accountHistory,
        figurineCardCodeHistory,
      );
      return limited;
    });
  };

  // 添加小塑像兑换卡历史记录
  const addFigurineCardHistory = (code: string) => {
    setFigurineCardCodeHistory((prev) => {
      // 如果已存在，先移除它
      const filtered = prev?.filter((item) => item !== code) || [];
      // 添加到末尾
      const updated = [...filtered, code];
      // 限制最多10条记录
      const limited = updated.slice(-10);
      saveHistory(
        snHistory,
        orderHistory,
        deviceGiftCardHistory,
        accountHistory,
        limited,
      );
      return limited;
    });
  };
  // 添加账号历史记录
  const addAccountHistory = (account: { phone: string; id: string }) => {
    setAccountHistory((prev) => {
      // 如果已存在，先移除它
      const filtered = prev?.filter((item) => item.id !== account.id) || [];
      // 添加到末尾
      const updated = [...filtered, account];
      // 限制最多10条记录
      const limited = updated.slice(-10);

      saveHistory(
        snHistory,
        orderHistory,
        deviceGiftCardHistory,
        limited,
        figurineCardCodeHistory,
      );
      return limited;
    });
  };

  // 移除SN历史记录
  const removeSnHistory = (sn: string) => {
    setSnHistory((prev) => {
      const filtered = prev?.filter((item) => item !== sn) || [];

      saveHistory(
        filtered,
        orderHistory,
        deviceGiftCardHistory,
        accountHistory,
        figurineCardCodeHistory,
      );

      return filtered;
    });
    if (isSnHistoryActive(sn)) {
      router.push(routes.apps.snLookup.sn.index.path);
    }
  };

  // 移除订单历史记录
  const removeOrderHistory = (order: string) => {
    setOrderHistory((prev) => {
      const filtered = prev?.filter((item) => item !== order) || [];

      saveHistory(
        snHistory,
        filtered,
        deviceGiftCardHistory,
        accountHistory,
        figurineCardCodeHistory,
      );

      return filtered;
    });
    if (isOrderHistoryActive(order)) {
      router.push(routes.apps.snLookup.order.index.path);
    }
  };

  // 移除设备礼品卡码历史记录
  const removeDeviceGiftCardHistory = (deviceGiftCardCode: string) => {
    setDeviceGiftCardHistory((prev) => {
      const filtered =
        prev?.filter((item) => item !== deviceGiftCardCode) || [];
      saveHistory(
        snHistory,
        orderHistory,
        filtered,
        accountHistory,
        figurineCardCodeHistory,
      );
      return filtered;
    });
    if (isDeviceGiftCardHistoryActive(deviceGiftCardCode)) {
      router.push(routes.apps.snLookup.deviceGiftCard.index.path);
    }
  };

  // 添加设备礼品卡码历史记录
  const addDeviceGiftCardCodeHistory = (code: string) => {
    setDeviceGiftCardHistory((prev) => {
      // 如果已存在，先移除它
      const filtered = prev?.filter((item) => item !== code) || [];
      // 添加到末尾
      const updated = [...filtered, code];
      // 限制最多10条记录
      const limited = updated.slice(-10);

      saveHistory(
        snHistory,
        orderHistory,
        deviceGiftCardHistory,
        accountHistory,
        limited,
      );
      return limited;
    });
  };

  // 移除账号历史记录
  const removeAccountHistory = (account: { phone: string; id: string }) => {
    setAccountHistory((prev) => {
      const filtered = prev?.filter((item) => item.id !== account.id) || [];

      saveHistory(
        snHistory,
        orderHistory,
        deviceGiftCardHistory,
        filtered,
        figurineCardCodeHistory,
      );

      return filtered;
    });
    if (isAccountHistoryActive(account)) {
      router.push(routes.apps.snLookup.account.index.path);
    }
  };
  // 移除小塑像兑换卡历史记录
  const removeFigurineCardHistory = (figurineCardCode: string) => {
    setFigurineCardCodeHistory((prev) => {
      const filtered = prev?.filter((item) => item !== figurineCardCode) || [];
      saveHistory(
        snHistory,
        orderHistory,
        deviceGiftCardHistory,
        accountHistory,
        filtered,
      );
      return filtered;
    });
    if (isFigurineCardHistoryActive(figurineCardCode)) {
      router.push(routes.apps.snLookup.figurineCard.index.path);
    }
  };
  // 处理SN搜索
  const handleHistoricalSearchSn = (sn: string) => {
    try {
      SerialNumber.decodeSn(sn);
      addSnHistory(sn);
      router.push(routes.apps.snLookup.sn.baseInfo.path(sn));
    } catch {
      throw new Error("设备 SN 格式错误");
    }
  };

  // 处理订单搜索
  const handleHistoricalSearchSalesOrderNo = async (orderNo: string) => {
    const data = await listDevice({ salesOrderNo: [orderNo] });
    if (data.result.length === 0) {
      throw new Error("该订单号不存在");
    }
    addOrderHistory(orderNo);
    router.push(routes.apps.snLookup.order.snList.path(orderNo));
  };

  // 处理设备礼品卡码搜索
  const handleHistoricalSearchDeviceGiftCardCode = async (code: string) => {
    const { data } = await getDeviceGiftCardByCode(code);

    if (!data?.deviceGiftCardInfo?.length) {
      throw new Error("没有该设备礼品卡");
    }
    addDeviceGiftCardCodeHistory(code);
    router.push(routes.apps.snLookup.deviceGiftCard.baseInfo.path(code));
  };

  // 处理账号搜索
  const handleHistoricalSearchAccount = async (phone: string) => {
    const data = await listUsers({
      scope: settings.pal.user.scopes.split(","),
      phone,
    });
    if (data.result.length === 0) {
      throw new Error("请输入正确的手机号");
    }
    const id = data.result[0].id;
    addAccountHistory({ phone, id });
    router.push(routes.apps.snLookup.account.baseInfo.path(data.result[0].id));
  };
  // 处理小塑像兑换卡搜索
  const handleHistoricalSearchFigurineCard = async (code: string) => {
    const data = await getFigurineCardByCode(code);
    if (!data.success) {
      throw new Error(data.message);
    }
    addFigurineCardHistory(code);
    router.push(routes.apps.snLookup.figurineCard.baseInfo.path(code));
  };
  return {
    isLoaded,
    snHistory,
    orderHistory,
    deviceGiftCardHistory,
    accountHistory,
    addSnHistory,
    addOrderHistory,
    addDeviceGiftCardCodeHistory,
    removeSnHistory,
    removeOrderHistory,
    handleHistoricalSearchSn,
    handleHistoricalSearchSalesOrderNo,
    handleHistoricalSearchDeviceGiftCardCode,
    isMenuActive,
    isSnHistoryActive,
    isOrderHistoryActive,
    removeDeviceGiftCardHistory,
    isDeviceGiftCardHistoryActive,
    isAccountHistoryActive,
    handleHistoricalSearchAccount,
    addAccountHistory,
    removeAccountHistory,
    handleHistoricalSearchFigurineCard,
    removeFigurineCardHistory,
    addFigurineCardHistory,
    isFigurineCardHistoryActive,
    figurineCardCodeHistory,
    hasViewAccountPermission,
  };
};

const [useSnLookup, SnLookupProvider] = createHookedContext(useHook);
export { SnLookupProvider, useSnLookup };
