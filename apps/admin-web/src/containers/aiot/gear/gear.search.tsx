import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { validateMongoId } from "src/lib/validate";

export const gearSearchItems: SearchFormItem[] = [
  {
    label: "设备 ID",
    name: "id",
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的设备 ID" }],
  },
  {
    label: "EID",
    name: "eid",
    element: <Input placeholder="请输入" allowClear />,
  },
  {
    label: "SN",
    name: "sn",
    element: <Input placeholder="请输入" allowClear />,
  },
];
