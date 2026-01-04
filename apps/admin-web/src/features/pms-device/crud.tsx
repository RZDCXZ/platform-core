import { DeviceAbnormalState, DeviceStatus, DeviceStockStatus, ListDevicesRequest } from "@haivivi/pms-sdk-ts";
import { ReactNode } from "react";

import DeviceDestroyedIcon from "src/assets/device-destroyed.svg";
import DeviceReturnedIcon from "src/assets/device-returned.svg";
import DeviceShippedIcon from "src/assets/device-shipped.svg";
import DeviceUnspecified from "src/assets/device-unspecified.svg";
import DeviceWaitingIcon from "src/assets/device-waiting.svg";
import InStockIcon from "src/assets/in-stock.svg";
import RetailSyncIcon from "src/assets/retail-sync.svg";
import StockOutIcon from "src/assets/stock-out.svg";
import { useQuery } from "src/lib/react-api";
import { pms } from "src/services";

/**
 * Api Error
 */
export const deviceApiErrorMap: { [key: string]: { [key: string]: string } } = {
  DEVICE_NOT_FOUND: {
    deviceId: "设备不存在，请重新输入设备ID",
    deviceGenRecordId: "没有符合条件的数据",
  },
  CASTERROR: {
    _id: "请输入正确的设备ID",
  },
  FORBIDDEN: {
    deviceGenRecordId: "您没有查询权限，需要角色sys:manufacturer-bot",
  },
  MIIT_LICENSE_NOT_FOUND: {
    imei: "没有符合条件的数据",
  },
};

/**
 * 获取设备列表
 * @param req 设备列表请求参数
 * @returns
 */
export const useDevicesList = (req: ListDevicesRequest = {}) => {
  const [state, listDevices] = useQuery(pms.listDevices, req);
  return [state, listDevices] as const;
};

/**
 * 获取设备详情
 * @param id
 * @returns
 */
export const useDevice = (id: string) => {
  const [state, getDevice] = useQuery(pms.getDevice, { deviceIdOrSN: id });
  return [state, getDevice] as const;
};

/**
 * 通过 SN 获取设备详情
 * @param sn
 * @returns
 */
export const useDeviceBySn = (sn: string) => {
  const [state, getDevice] = useQuery(pms.getDeviceBySn, { body: { sn } });
  return [state, getDevice] as const;
};

/**
 * 库存状态
 */
export const deviceStockStatusUiList = [
  { value: DeviceStockStatus.IN_STOCK, text: "在库" },
  { value: DeviceStockStatus.STOCK_OUT, text: "未在库" },
];
export const toDeviceStockStatusText = (status: DeviceStockStatus) =>
  deviceStockStatusUiList.find((item) => item.value === status)?.text;
export const toDeviceStockStatusValue = (text: string) =>
  deviceStockStatusUiList.find((item) => item.text === text)?.value || "";
export const deviceStockStatusTextList = deviceStockStatusUiList.map((item) => item.text);

export const deviceStockStatusMenuList = [
  {
    value: "STOCK_OUT_SALE",
    text: "销售出库",
    status: DeviceStockStatus.STOCK_OUT,
    icon: <img src={StockOutIcon} alt="stock out" />,
  },
  {
    value: "STOCK_OUT_DEPLOY",
    text: "调拨出库",
    status: DeviceStockStatus.STOCK_OUT,
    icon: <img src={StockOutIcon} alt="stock out" />,
  },
  {
    value: "IN_STOCK_PRODUCT",
    text: "生产入库",
    status: DeviceStockStatus.IN_STOCK,
    icon: <img src={InStockIcon} alt="in stock" />,
  },
  {
    value: "IN_STOCK_DEPLOY",
    text: "调拨入库",
    status: DeviceStockStatus.IN_STOCK,
    icon: <img src={InStockIcon} alt="in stock" />,
  },
  {
    value: "IN_STOCK",
    text: "好品退回",
    status: DeviceStockStatus.IN_STOCK,
    icon: <img src={InStockIcon} alt="in stock" />,
  },
  {
    value: "IN_STOCK_DEFECTIVE",
    text: "次品退回",
    status: DeviceStockStatus.IN_STOCK,
    icon: <img src={InStockIcon} alt="in stock" />,
  },
];
export const toDeviceStockStatusMenuText = (val: string) =>
  deviceStockStatusMenuList.find((item) => item.value === val)?.text;

/**
 * 销售状态
 */
export type DeviceStatusUiItem = {
  value: DeviceStatus;
  text: string;
  actionText: string;
  icon: ReactNode;
  actions: DeviceStatus[];
};
export const deviceStatusUiList: DeviceStatusUiItem[] = [
  {
    value: DeviceStatus.UNSPECIFIED,
    text: "未指定",
    actionText: "",
    actions: [],
    icon: <img src={DeviceUnspecified} alt="unspecified" />,
  },
  {
    value: DeviceStatus.WAITING,
    text: "可销售",
    actionText: "",
    actions: [],
    icon: <img src={DeviceWaitingIcon} alt="waiting" />,
  },
  {
    value: DeviceStatus.SHIPPED,
    text: "已售出",
    actionText: "取消退货",
    actions: [DeviceStatus.RETURNED],
    icon: <img src={DeviceShippedIcon} alt="shipped" />,
  },
  {
    value: DeviceStatus.RETURNED,
    text: "已退款",
    actionText: "退货",
    actions: [DeviceStatus.SHIPPED, DeviceStatus.DESTROYED],
    icon: <img src={DeviceReturnedIcon} alt="returned" />,
  },
  {
    value: DeviceStatus.DESTROYED,
    text: "已销毁",
    actionText: "销毁",
    actions: [],
    icon: <img src={DeviceDestroyedIcon} alt="destroyed" />,
  },
];

export const toDeviceStatusText = (status: DeviceStatus) =>
  deviceStatusUiList.find((item) => item.value === status)?.text;
export const toDeviceStatusValue = (text: string) => deviceStatusUiList.find((item) => item.text === text)?.value || "";
export const deviceStatusTextList = deviceStatusUiList.map((item) => item.text);

/**
 * 异常状态
 */

export type DeviceAbnormalStateItem = {
  color: string;
  uiType: "tag" | "text";
  value: DeviceAbnormalState;
  text: string;
};
export const deviceAbnormalStatsUiList: DeviceAbnormalStateItem[] = [
  { color: "#52C41A", uiType: "text", value: DeviceAbnormalState.NO_ABNORMAL, text: "无异常" },
  { color: "#FFFFB8", uiType: "tag", value: DeviceAbnormalState.REFUNDED_NO_RECEIVED, text: "未收到货" },
  { color: "#FFCCC7", uiType: "tag", value: DeviceAbnormalState.REFUND_ONLY, text: "仅退款" },
  { color: "#FF4D4F", uiType: "text", value: DeviceAbnormalState.ABNORMAL_SHIPPING, text: "异常出货" },
  { color: "#D9F7BE", uiType: "tag", value: DeviceAbnormalState.PENDING_SHIPMENT, text: "待发货" },
  {
    color: "rgba(0,0,0,0.08)",
    uiType: "tag",
    value: DeviceAbnormalState.IN_USE_AFTER_DESTRUCTION,
    text: "销毁后仍在使用",
  },
  { color: "#FF4D4F", uiType: "text", value: DeviceAbnormalState.ACTIVED_BEFORE_SHIPPING, text: "在库激活" },
  {
    color: "rgba(0,0,0,0.08)",
    uiType: "tag",
    value: DeviceAbnormalState.ACTIVED_AFTER_DESTRUCTION,
    text: "销毁后激活",
  },
];
export const toDeviceAbnormalStateText = (state: DeviceAbnormalState) =>
  deviceAbnormalStatsUiList.find((item) => item.value === state)?.text;

/**
 * 订单操作
 */

export const orderActionUiList = [
  {
    value: DeviceStatus.RETURNED,
    text: "订单号退款",
    icon: <img src={DeviceReturnedIcon} alt="returned" />,
  },
  {
    value: "RETAIL_SYNC" as any,
    text: "零售数据同步",
    icon: <img src={RetailSyncIcon} alt="retail sync" />,
  },
];
export const toOrderValue = (status) => orderActionUiList.find((item) => item.text === status)?.value;
