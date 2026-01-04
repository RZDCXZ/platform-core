import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { validateMongoId } from "src/lib/validate";

export const projectSearchItems: SearchFormItem[] = [
  {
    label: "项目 ID",
    name: "id",
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的项目 ID" }],
  },
  {
    label: "项目名",
    name: "name_like",
    element: <Input placeholder="请输入" allowClear />,
  },
  {
    label: "创建时间",
    name: "createAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
