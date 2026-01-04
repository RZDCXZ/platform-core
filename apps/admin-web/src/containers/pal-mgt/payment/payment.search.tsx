import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { AsyncUserSelect } from "src/features/pal-user";
import { PlanChannelSelect, PlanSelect } from "src/features/plan";
import { validateMongoId } from "src/lib/validate";

export const paymentSearchItems: SearchFormItem[] = [
  {
    label: "流水号",
    name: "txn",
    element: <Input placeholder="请输入流水号" allowClear />,
  },
  {
    label: "订单编号",
    name: "orderId",
    element: <Input placeholder="请输入订单编号" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的订单编号" }],
  },
  {
    label: "订阅编号",
    name: "subscriptionId",
    element: <Input placeholder="请输入订阅编号" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的订阅编号" }],
  },
  {
    label: "用户",
    name: "uid",
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />,
  },
  {
    label: "支付渠道",
    name: "channel",
    element: <PlanChannelSelect placeholder="请选择支付渠道" allowClear />,
  },
  {
    label: "套餐",
    name: "planId",
    element: <PlanSelect placeholder="请选择套餐" allowClear />,
  },
  {
    label: "外部 ID",
    name: "externalId",
    element: <Input placeholder="请输入外部 ID" allowClear />,
  },
  {
    label: "支付时间",
    name: "purchaseAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: "订单创建时间",
    name: "orderCreateAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: "订阅创建时间",
    name: "subscriptionCreateAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
