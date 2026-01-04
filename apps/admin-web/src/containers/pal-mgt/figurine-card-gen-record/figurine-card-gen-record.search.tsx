import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { FigurineCardGenRecordSelect } from "src/features/figurine-card-gen-record";
import { validateMongoId } from "src/lib/validate";

export const figurineCardGenRecordSearchItems: SearchFormItem[] = [
  {
    label: "生成记录 ID",
    name: "id",
    element: <Input placeholder="请输入生成记录 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的生成记录 ID" }],
  },
  {
    label: "小塑像 ID",
    name: "figurineId",
    element: <Input placeholder="请输入小塑像 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的小塑像 ID" }],
  },
  {
    label: "角色 ID",
    name: "characterId",
    element: <Input placeholder="请输入角色 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的角色 ID" }],
  },
  {
    label: "状态",
    name: "status",
    element: <FigurineCardGenRecordSelect placeholder="请选择状态" allowClear />,
  },
  {
    label: "创建时间",
    name: "createAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
