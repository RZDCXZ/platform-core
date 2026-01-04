import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { ResourceTypeSelector, ScopeLevelSelector } from "src/features/access-policy/form";

export const accessPolicySearchItems: SearchFormItem[] = [
  {
    label: "范围",
    name: "scope",
    element: <Input addonBefore={ScopeLevelSelector(false)} placeholder="请输入范围" allowClear />,
  },
  {
    label: "范围层级",
    name: "scopeLevel",
    hidden: true,
    element: <Input hidden />,
  },
  {
    label: "资源",
    name: "resource",
    element: <Input addonBefore={ResourceTypeSelector(false)} placeholder="请输入资源" allowClear />,
  },
  {
    label: "资源类型",
    name: "resourceType",
    hidden: true,
    element: <Input hidden />,
  },
  {
    label: "筛选参数",
    name: "filters",
    element: <Input.TextArea placeholder="请输入筛选参数" autoSize={{ minRows: 1 }} autoComplete="off" allowClear />,
  },
];
