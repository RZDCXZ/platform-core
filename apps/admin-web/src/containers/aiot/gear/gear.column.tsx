import { Gear, ListProjectGearsRequest } from "@haivivi/aiot-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { ymdhms } from "src/lib/lang/time";

export type ListRequest = Omit<ListProjectGearsRequest, "projectKey">;

export type SearchValues = {
  createAt?: any;
} & ListRequest;

type GearColumnsProps = {
  search: SearchValues;
  projectKey: string;
};

export const getGearColumns = (props: GearColumnsProps): AdColumnsType<Gear> => {
  const { search, projectKey } = props;
  return [
    {
      title: "设备 ID",
      dataIndex: "id",
      render: (id) => <Link to={`/aiot/projects/${projectKey}/gears/${id}/info`}>{id.slice(-6)}</Link>,
    },
    {
      title: "EID",
      dataIndex: "eid",
    },
    {
      title: "SN",
      dataIndex: "sn",
    },
    {
      title: "绑定用户 ID",
      dataIndex: "bindTo",
    },
    {
      title: "创建时间",
      dataIndex: "createAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?._sort?.includes("createAt")
        ? search._sort === "createAt"
          ? "ascend"
          : "descend"
        : null,
    },
    {
      title: "更新时间",
      dataIndex: "updateAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: search?._sort?.includes("updateAt")
        ? search._sort === "updateAt"
          ? "ascend"
          : "descend"
        : null,
    },
  ];
};
