/**
 * 设备状态
 */
enum PalDeviceStatus {
  WAITING = "WAITING", // 待生产
  SHIPPED = "SHIPPED", // 已出厂
  RETURNED = "RETURNED", // 已返厂
  DESTROYED = "DESTROYED", // 已销毁
}

export const deviceStatusUiList = [
  { value: PalDeviceStatus.WAITING, text: "待生产" },
  { value: PalDeviceStatus.SHIPPED, text: "已出厂" },
  { value: PalDeviceStatus.RETURNED, text: "已返厂" },
  { value: PalDeviceStatus.DESTROYED, text: "已销毁" },
];
export const toDeviceStatusText = (status: PalDeviceStatus) =>
  deviceStatusUiList.find((item) => item.value === status)?.text;
export const toDeviceStatusValue = (text: string) => deviceStatusUiList.find((item) => item.text === text)?.value || "";
export const deviceStatusTextList = deviceStatusUiList.map((item) => item.text);
