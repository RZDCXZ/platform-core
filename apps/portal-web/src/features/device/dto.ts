import deviceDestroyedIcon from "@/assets/images/apps/stock/device-destroyed.svg";
import deviceReturnedIcon from "@/assets/images/apps/stock/device-returned.svg";
import deviceShippedIcon from "@/assets/images/apps/stock/device-shipped.svg";
import deviceUnspecified from "@/assets/images/apps/stock/device-unspecified.svg";
import deviceWaitingIcon from "@/assets/images/apps/stock/device-waiting.svg";
import inStockIcon from "@/assets/images/apps/stock/in-stock.svg";
import stockOutIcon from "@/assets/images/apps/stock/stock-out.svg";

import type {
  Device,
  DeviceAbnormalState,
  DeviceAbnormalStateItem,
  DeviceStatus,
  DeviceStatusUiItem,
  DeviceStockStatus,
  DeviceStockStatusUiItem,
} from "./type";
import type { Device as BaseDevice } from "@haivivi/pms-sdk-ts-fetch";

export function toDevice(device: BaseDevice): Device {
  return {
    status: device.status,
    abnormalStates: device.abnormalStates,
    eid: device.eid,
    name: device.name,
    sn: device.sn,
    sku: device.sku,
    mfr: device.mfr,
    mfrWeek: device.mfrWeek,
    seller: device.seller,
    series: device.series,
    statUpdDesc: device.statUpdDesc,
    activateAt: device.activateAt,
    activateCity: device.activateCity,
    activateIp: device.activateIp,
    lastSeenAt: device.lastSeenAt,
    lastSeenIp: device.lastSeenIp,
    destroyAt: device.destroyAt,
    genRecordId: device.genRecordId,
    guaranteeDays: device.guaranteeDays,
    stockState: device.stockState,
    statusUpdateAt: device.statusUpdateAt,
    salesOrderNo: device.salesOrderNo,
    id: device.id,
    createAt: device.createAt,
    updateAt: device.updateAt,
  };
}

/**
 * 设备异常状态选项
 */
export const deviceAbnormalStatsUiList: DeviceAbnormalStateItem[] = [
  {
    color: "#52C41A",
    uiType: "text",
    value: "NO_ABNORMAL",
    text: "无异常",
  },
  {
    color: "#FFFFB8",
    uiType: "tag",
    value: "REFUNDED_NO_RECEIVED",
    text: "未收到货",
  },
  {
    color: "#FFCCC7",
    uiType: "tag",
    value: "REFUND_ONLY",
    text: "仅退款",
  },
  {
    color: "#FF4D4F",
    uiType: "text",
    value: "ABNORMAL_SHIPPING",
    text: "异常出货",
  },
  {
    color: "#D9F7BE",
    uiType: "tag",
    value: "PENDING_SHIPMENT",
    text: "待发货",
  },
  {
    color: "rgba(0,0,0,0.08)",
    uiType: "tag",
    value: "IN_USE_AFTER_DESTRUCTION",
    text: "销毁后仍在使用",
  },
  {
    color: "#FF4D4F",
    uiType: "text",
    value: "ACTIVED_BEFORE_SHIPPING",
    text: "在库激活",
  },
  {
    color: "rgba(0,0,0,0.08)",
    uiType: "tag",
    value: "ACTIVED_AFTER_DESTRUCTION",
    text: "销毁后激活",
  },
];

/**
 * 设备状态选项
 */
export const deviceStatusUiList: DeviceStatusUiItem[] = [
  {
    value: "UNSPECIFIED",
    text: "未指定",
    actionText: "",
    actions: [],
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- SVG 图片
    icon: deviceUnspecified.src,
  },
  {
    value: "WAITING",
    text: "可销售",
    actionText: "",
    actions: [],
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- SVG 图片
    icon: deviceWaitingIcon.src,
  },
  {
    value: "SHIPPED",
    text: "已售出",
    actionText: "取消退货",
    actions: ["RETURNED"],
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- SVG 图片
    icon: deviceShippedIcon.src,
  },
  {
    value: "RETURNED",
    text: "已退款",
    actionText: "退货",
    actions: ["SHIPPED", "DESTROYED"],
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- SVG 图片
    icon: deviceReturnedIcon.src,
  },
  {
    value: "DESTROYED",
    text: "已销毁",
    actionText: "销毁",
    actions: [],
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- SVG 图片
    icon: deviceDestroyedIcon.src,
  },
];

export const deviceStockStatusUiList: DeviceStockStatusUiItem[] = [
  {
    value: "IN_STOCK",
    text: "在库",
    actionText: "入库",
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- SVG 图片
    icon: inStockIcon.src,
  },
  {
    value: "STOCK_OUT",
    text: "未在库",
    actionText: "出库",
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access -- SVG 图片
    icon: stockOutIcon.src,
  },
];

/**
 * 根据设备库存状态码获取设备库存状态文本
 */
export const toDeviceStockStatusText = (status: DeviceStockStatus) =>
  deviceStockStatusUiList.find((item) => item.value === status)?.text;

/**
 * 异常状态文本转换
 */
export const toDeviceAbnormalStateText = (state: DeviceAbnormalState) =>
  deviceAbnormalStatsUiList.find((item) => item.value === state)?.text;

/**
 * 销售状态文本转换
 */
export const toDeviceStatusText = (status: DeviceStatus) =>
  deviceStatusUiList.find((item) => item.value === status)?.text;
