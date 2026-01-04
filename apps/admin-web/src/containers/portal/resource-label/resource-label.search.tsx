import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { PartnerSelect } from "src/features/partner";

export const ResourceLabelSearchItems: SearchFormItem[] = [
  {
    label: "标签 KEY",
    name: "key",
    element: <Input placeholder="请输入标签 KEY" allowClear />,
  },
  {
    label: "标签名",
    name: "name",
    element: <Input placeholder="请输入标签名" allowClear />,
  },
  {
    label: "合作伙伴",
    name: "partnerId",
    element: <PartnerSelect placeholder="请选择合作伙伴" allowClear />,
  },
];
