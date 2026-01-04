import { ListOrdersRequest } from "@haivivi/pal-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { ExpanOrder, toOrderStatusText } from "src/features/order";
import { toPlanChannelText } from "src/features/plan";
import { ymdhms } from "src/lib/lang/time";

export const orderColumns = ({
  search,
}: {
  search: {
    purchaseAt?: any;
    createAt?: any;
  } & ListOrdersRequest;
}): AdColumnsType<ExpanOrder> => [
  {
    title: "订单编号",
    dataIndex: "id",
    render: (value) => <Link to={`/pal/membership/orders/${value}/info`}>{value.slice(-6)}</Link>,
  },
  {
    title: "用户昵称",
    dataIndex: "user",
    compute: (value) => value.nickname,
    render: (value) => <Link to={`/pal/users/${value.id}/info`}>{value.nickname}</Link>,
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
    compute: (value) => toOrderStatusText(value),
  },
  {
    title: "外部 ID",
    dataIndex: "externalId",
  },
  {
    title: "支付时间",
    dataIndex: "purchaseAt",
    compute: (value) => ymdhms(value),
    sorter: true,
    defaultSortOrder: search._sort?.includes("purchaseAt")
      ? (search._sort as String) === "purchaseAt"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: (value) => ymdhms(value),
    sorter: true,
    defaultSortOrder: search._sort?.includes("createAt") ? (search._sort === "createAt" ? "ascend" : "descend") : null,
  },
];
