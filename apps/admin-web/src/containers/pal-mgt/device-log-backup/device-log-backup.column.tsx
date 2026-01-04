import { DeviceLogBackup } from "@haivivi/pal-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { toDeviceLogStatusText } from "src/features/device-log-backup";
import { ymdhm, ymdhms } from "src/lib/lang/time";

export const getDeviceLogBackupColumns = ({ search }): AdColumnsType<DeviceLogBackup> => [
  {
    title: "日志存档 ID",
    dataIndex: "id",
    render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
  },
  {
    title: "存储文件 Key",
    dataIndex: "key",
    render: (val) => val || "--",
  },
  {
    title: "状态",
    width: 100,
    dataIndex: "status",
    render: toDeviceLogStatusText,
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search?._sort ? (search._sort === "createAt" ? "ascend" : "descend") : null,
  },
  {
    title: "时间范围",
    dataIndex: "timeRange",
    render: (val) => (
      <span>
        {ymdhm(val.start)} 至 {ymdhm(val.end)}
      </span>
    ),
  },
  {
    title: "日志条数",
    width: 100,
    dataIndex: "size",
    render: (val) => val || "--",
  },
];
