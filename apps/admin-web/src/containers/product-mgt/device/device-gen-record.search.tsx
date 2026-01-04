import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { validateMongoId } from "src/lib/validate";

export const genRecordSearchItems: SearchFormItem[] = [
  {
    label: "制造商Id",
    name: "mfrId",
    element: <Input placeholder="请输入制造商Id" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效制造商 Id" }],
  },
  {
    label: "销售渠道Id",
    name: "sellerId",
    element: <Input placeholder="请输入销售渠道Id" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效销售渠道 Id" }],
  },
  {
    label: "系列Id",
    name: "seriesId",
    element: <Input placeholder="请输入系列Id" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效系列 Id" }],
  },
  {
    label: "SKU",
    name: "sku",
    element: <Input placeholder="请输入 SKU" allowClear />,
  },
];
