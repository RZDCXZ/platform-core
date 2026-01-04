import { DeviceGiftCard } from "@haivivi/pal-sdk-ts";
import { Divider, Space } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { PAL_BU } from "src/config";
import { ymdhms } from "src/lib/lang/time";

export const deviceGiftCardColumns = (props): AdColumnsType<DeviceGiftCard> => [
  {
    title: "code",
    dataIndex: "code",
    fixed: "left",
    render: (code, record) => <Link to={`/pal/gtm/device-gift-cards/${record.id}/info`}>{code.slice(-4)}</Link>,
  },
  {
    title: "促销名",
    dataIndex: "campaignName",
    compute: (_, record) => record.campaign?.name,
  },
  {
    title: "促销 ID",
    dataIndex: "campaignId",
    render: (_, record) =>
      record.campaign?.id && (
        <Link to={`/pal/gtm/campaigns/${record.campaign?.id}/info`}>{record.campaign?.id.slice(-6)}</Link>
      ),
    compute: (_, record) => record.campaign?.id,
  },
  {
    title: "兑换截止日期",
    dataIndex: "expireAt",
    compute: (value) => value && ymdhms(value),
  },
  {
    title: "标签",
    dataIndex: "tags",
    compute: (value) => value && value.join(";"),
  },
  {
    title: "创建日期",
    dataIndex: "createAt",
    compute: (value) => ymdhms(value),
    sorter: true,
    defaultSortOrder: props.search?._sort ? (props.search._sort === "createAt" ? "ascend" : "descend") : null,
  },
  {
    title: "使用时间",
    dataIndex: "useAt",
    compute: (value) => value && ymdhms(value),
    sorter: true,
  },
  {
    title: "使用者 ID",
    dataIndex: "uid",
    render: (uid) => (uid ? <Link to={`/pal/users/${uid}/info`}>{uid.slice(-6)}</Link> : "--"),
  },
  {
    title: "使用设备 SN",
    dataIndex: "sn",
    render: (sn) =>
      sn ? <Link to={`/product-mgt/devices/devices-list?bu=${PAL_BU}&sn=${sn}`}>{sn.slice(-6)}</Link> : "--",
  },
  {
    title: "使用虚拟设备 ID",
    dataIndex: "virtualDevice",
    render: (virtualDevice) =>
      virtualDevice ? (
        <Link to={`/pal/virtual-devices/${virtualDevice.id}/info`}>{virtualDevice.id.slice(-6)}</Link>
      ) : (
        "--"
      ),
  },
  {
    title: "订单 ID",
    dataIndex: "orders",
    render: (orders) =>
      orders ? (
        <Space split={<Divider type="vertical" />}>
          {orders.map((order) => (
            <Link to={`/pal/membership/orders/${order.id}/info`}>{order.id.slice(-6)}</Link>
          ))}
        </Space>
      ) : (
        "--"
      ),
  },
  {
    title: "订阅 ID",
    dataIndex: "subscrition",
    render: (subscrition) =>
      subscrition ? (
        <Link to={`/pal/membership/subscriptions/${subscrition.id}/info`}>{subscrition.id.slice(-6)}</Link>
      ) : (
        "--"
      ),
  },
];
