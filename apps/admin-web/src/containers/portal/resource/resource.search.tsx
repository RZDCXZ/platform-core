import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { PartnerSelect } from "src/features/partner";
import { LabelSelect } from "src/features/resource-label";
import { validateMongoId } from "src/lib/validate";

export const ResourceFilterItems: SearchFormItem[] = [
  {
    label: "资源ID",
    name: "id",
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的资源ID" }],
  },
  { label: "资源名", name: "name", element: <Input placeholder="请输入" allowClear /> },
  { label: "合作伙伴", name: "partnerId", element: <PartnerSelect placeholder="请选择合作伙伴" allowClear /> },
  {
    label: "标签",
    name: "labelIds",
    element: <LabelSelect allowCreate={false} placeholder="请选择标签" allowClear />,
  },
  { label: "文件类型", name: "contentType_start", element: <Input placeholder="请输入" allowClear /> },
];
