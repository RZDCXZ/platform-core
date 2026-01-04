import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { ResellerSelect } from "src/features/reseller/form";
import { DeviceStockStatusSelect, StockTypeSelect } from "src/features/stock";

export const stockSearchItems: SearchFormItem[] = [
  {
    label: "设备sn",
    name: "sn",
    element: <Input placeholder="请输入设备sn" allowClear />,
  },
  {
    label: "PMS状态",
    name: "stockState.status",
    element: <DeviceStockStatusSelect placeholder="请选择PMS状态" allowClear />,
  },
  {
    label: "经销商",
    name: "stockState.reseller",
    element: <ResellerSelect placeholder="请输入经销商" allowClear />,
  },
  {
    label: "类型",
    name: "stockState.outboundType",
    element: <StockTypeSelect placeholder="请选择类型" allowClear />,
  },
  {
    label: "最近出入库",
    name: "lastStockUpdateAt",
    element: (
      <DatePicker.RangePicker
        style={{
          width: 320,
        }}
        allowClear
        showTime
        placeholder={["开始时间", "结束时间"]}
        format="YYYY-MM-DD HH:mm"
      />
    ),
  },
];
