import { ListSubscriptionsRequest } from "@haivivi/pal-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { toPlanChannelText } from "src/features/plan";
import { ExpanSubscription, toSubscriptionStatusText } from "src/features/subscription";
import { ymdhms } from "src/lib/lang/time";

export const subscriptionColumns = ({
  search,
}: {
  search: {
    renewAt?: any;
    createAt?: any;
  } & ListSubscriptionsRequest;
}): AdColumnsType<ExpanSubscription> => [
  {
    title: "订阅编号",
    dataIndex: "id",
    render: (value) => <Link to={`/pal/membership/subscriptions/${value}/info`}>{value.slice(-6)}</Link>,
  },
  {
    title: "用户昵称",
    dataIndex: "user",
    compute: (value) => value.nickname,
    render: (value) => <Link to={`/pal/users/${value?.id}/info`}>{value?.nickname}</Link>,
  },
  {
    title: "支付渠道",
    dataIndex: "channel",
    compute: (value) => toPlanChannelText(value),
  },
  {
    title: "套餐",
    dataIndex: "plan",
    compute: (value) => value.name,
  },
  {
    title: "状态",
    dataIndex: "status",
    compute: (value) => toSubscriptionStatusText(value),
  },
  {
    title: "支付笔数",
    dataIndex: "renewCount",
  },
  {
    title: "外部 ID",
    dataIndex: "externalId",
  },
  {
    title: "下次续订时间",
    dataIndex: "nextRenewAt",
    compute: (value) => ymdhms(value),
    sorter: true,
    defaultSortOrder: search?._sort?.includes("nextRenewAt")
      ? (search._sort as String) === "nextRenewAt"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: (value) => ymdhms(value),
    sorter: true,
    defaultSortOrder: search?._sort?.includes("createAt") ? (search._sort === "createAt" ? "ascend" : "descend") : null,
  },
];
