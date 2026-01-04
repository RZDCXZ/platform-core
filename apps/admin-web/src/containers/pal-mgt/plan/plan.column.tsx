import { Plan, PlanChannel } from "@haivivi/pal-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { toPlanChannelText, toPlanPeriodText, toPlanTypeText } from "src/features/plan";

export const getPlanColumns = (): AdColumnsType<Plan> => [
  {
    title: "套餐 ID",
    dataIndex: "id",
    render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
  },
  {
    title: "套餐名",
    dataIndex: "name",
  },
  {
    title: "支付渠道",
    dataIndex: "channels",
    compute: (val) =>
      val
        .filter(Boolean)
        .map((item: PlanChannel) => toPlanChannelText(item))
        .join("、"),
  },
  {
    title: "属性",
    dataIndex: "type",
    compute: toPlanTypeText,
  },
  {
    title: "时长",
    dataIndex: "period",
    compute: toPlanPeriodText,
  },
  {
    title: "原价",
    dataIndex: "originalPrice",
    compute: (val) => (val ? `￥${val}` : "-"),
  },
  {
    title: "优惠价",
    dataIndex: "discountPrice",
    compute: (val) => (val ? `￥${val}` : "-"),
  },
  {
    title: "首购优惠",
    dataIndex: "firsttimePrice",
    compute: (val) => (val ? `￥${val}` : "-"),
  },
];
