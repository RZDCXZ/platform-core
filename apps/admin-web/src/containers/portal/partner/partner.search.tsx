import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { ScopeSelect } from "src/features/partner";

export const partnerSearchItems: SearchFormItem[] = [
  {
    label: "名称",
    name: "name",
    element: <Input placeholder="请输入名称" allowClear />,
  },
  {
    label: "Login Ns Key",
    name: "loginNsKey",
    element: <ScopeSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
];
