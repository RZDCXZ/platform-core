import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { PlanChannelSelect, PlanPeriodSelect, PlanTypeSelect } from "src/features/plan";
import { validateMongoId } from "src/lib/validate";

export const planSearchItems: SearchFormItem[] = [
  {
    label: "套餐 ID",
    name: "id",
    element: <Input placeholder="请输入套餐 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的套餐 ID" }],
  },
  {
    label: "套餐名",
    name: "name_like",
    element: <Input placeholder="请输入套餐名" allowClear />,
  },
  {
    label: "支付渠道",
    name: "channel",
    element: <PlanChannelSelect placeholder="请选择支付渠道" allowClear />,
  },
  {
    label: "属性",
    name: "type",
    element: <PlanTypeSelect placeholder="请选择属性" allowClear />,
  },
  {
    label: "时长",
    name: "period",
    element: <PlanPeriodSelect placeholder="请选择时长" allowClear />,
  },
];
