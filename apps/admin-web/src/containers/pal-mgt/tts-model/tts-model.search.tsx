import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { validateMongoId } from "src/lib/validate";

export const ttsModelSearchItems: SearchFormItem[] = [
  {
    label: "声音模型 ID",
    name: "id",
    element: <Input placeholder="请输入声音模型 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的声音模型 ID" }],
  },
  {
    label: "模型名",
    name: "name_like",
    element: <Input placeholder="请输入模型名" allowClear />,
  },
  {
    label: "供应商",
    name: "vendor",
    element: <Input placeholder="请输入供应商" allowClear />,
  },
];
