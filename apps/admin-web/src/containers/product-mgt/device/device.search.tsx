import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { DeviceMfrSelect } from "src/features/device-mfr";
import { DeviceSellerSelect } from "src/features/device-seller";
import { DeviceSeriesSelect } from "src/features/device-series";
import { DistrictSelect } from "src/features/district";
import { DeviceStatusSelect, DeviceStockStatusSelect } from "src/features/pms-device";
import { validateMongoId } from "src/lib/validate";

export const deviceSearchItems: SearchFormItem[] = [
  {
    label: "设备 ID",
    name: "id",
    element: <Input placeholder="请输入设备 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的设备 ID" }],
  },
  {
    label: "销售状态",
    name: "status",
    element: <DeviceStatusSelect placeholder="请选择销售状态" allowClear />,
  },
  {
    label: "库存状态",
    name: "stockState.status",
    element: <DeviceStockStatusSelect placeholder="请选择库存状态" allowClear />,
  },
  {
    label: "设备SN",
    name: "sn",
    element: <Input placeholder="请输入设备SN" allowClear />,
  },
  {
    label: "SKU",
    name: "sku",
    element: <Input placeholder="请输入SKU" allowClear />,
  },
  {
    label: "制造商",
    name: "mfrId",
    element: <DeviceMfrSelect placeholder="请选择制造商" allowClear />,
  },
  {
    label: "销售渠道",
    name: "sellerId",
    element: <DeviceSellerSelect placeholder="请选择销售渠道" allowClear />,
  },
  {
    label: "激活城市",
    name: "activateCity",
    element: <DistrictSelect placeholder="请选择激活城市" allowClear />,
  },
  {
    label: "激活时间",
    name: "activateAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: "设备订单号",
    name: "salesOrderNo",
    element: <Input placeholder="请输入设备订单号" allowClear />,
  },
  {
    label: "系列",
    name: "seriesId",
    element: <DeviceSeriesSelect placeholder="请选择" allowClear />,
  },
  {
    label: "IMEI",
    name: "imei",
    element: <Input placeholder="请输入 IMEI" allowClear />,
  },
];
