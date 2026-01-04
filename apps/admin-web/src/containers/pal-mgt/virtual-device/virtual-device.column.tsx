import { Avatar, Space } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { PAL_BU } from "src/config";
import { ExpanVirtualDevice } from "src/services";

export const virtualDeviceColumns: AdColumnsType<ExpanVirtualDevice> = [
  {
    title: "虚拟设备id",
    dataIndex: "id",
    render: (value) => <Link to={`/pal/virtual-devices/${value}/info`}>{value.slice(-6)}</Link>,
  },
  {
    title: "虚拟设备名",
    dataIndex: "name",
    render: (value) => value || "BubblePal",
  },
  {
    title: "用户",
    dataIndex: ["user", "nickname"],
    render: (_, record) => (
      <Space size="large">
        <Avatar size={28} src={record.user.avatar} />
        <Link to={`/pal/users/${record.user.id}/info`}>{record.user.nickname || record.user.id.slice(-6)}</Link>
      </Space>
    ),
    compute: (_, record) => record.user.nickname || record.user.id || "--",
  },
  {
    title: "儿童名",
    dataIndex: ["child", "name"],
  },
  {
    title: "绑定角色",
    dataIndex: "character",
    render: (val) => val?.name || val?.id || "--",
    compute: (val) => val?.name || val?.id || "--",
  },
  {
    title: "绑定聊天主题",
    dataIndex: "chatTopic",
    render: (val) => val?.title || val?.id || "--",
    compute: (val) => val?.title || val?.id || "--",
  },
  {
    title: "物理设备sn",
    dataIndex: "deviceSn",
    align: "center",
    render: (value) => {
      return value ? (
        <Link to={`/product-mgt/devices/devices-list?bu=${PAL_BU}&sn=${value}`}>{value}</Link>
      ) : (
        <div>--</div>
      );
    },
  },
];
