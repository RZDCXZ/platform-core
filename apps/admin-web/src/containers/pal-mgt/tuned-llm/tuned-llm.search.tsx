import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { validateMongoId } from "src/lib/validate";

export const tunedLLMSearchItems: SearchFormItem[] = [
  {
    label: "模型 ID",
    name: "id",
    element: <Input placeholder="请输入预训练大模型 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的预训练大模型 ID" }],
  },
  {
    label: "模型名",
    name: "name_like",
    element: <Input placeholder="请输入模型名" allowClear />,
  },
  {
    label: "大模型",
    name: "llm",
    element: <Input placeholder="请输入大模型" allowClear />,
  },
];
