import { User } from "@haivivi/auth-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { toDistrictLabels } from "src/features/district";
import { getPhoneNumber } from "src/features/phone/crud";
import { ymdhms } from "src/lib/lang/time";

export const getUserColumns = (): AdColumnsType<User> => [
  {
    title: "用户 ID",
    dataIndex: ["id"],
    width: 100,
    render: (value, record) => <Link to={record?.id}>{record?.id.slice(-6)}</Link>,
  },
  {
    title: "手机号",
    dataIndex: ["phone"],
    compute: (value, record) => getPhoneNumber({ dialingPrefix: record?.dialingPrefix, phone: value }),
  },
  {
    title: "邮箱",
    dataIndex: ["email"],
  },
  {
    title: "用户昵称",
    dataIndex: ["nickname"],
  },
  {
    title: "地区",
    dataIndex: ["registerRegion"],
    compute: (val) => toDistrictLabels(val).join(","),
  },
  {
    title: "用户来源",
    dataIndex: ["scope"],
  },
  {
    title: "最后活跃时间",
    dataIndex: ["lastSeeAt"],
    compute: ymdhms,
  },
];
