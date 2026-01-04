import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { validateMongoId } from "src/lib/validate";

export const agentSearchItems: SearchFormItem[] = [
  {
    label: "ID",
    name: "id",
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的ID" }],
  },
  {
    label: "对应设备 ID",
    name: "gearId",
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的对应设备 ID" }],
  },
  {
    label: "创建时间",
    name: "createAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
