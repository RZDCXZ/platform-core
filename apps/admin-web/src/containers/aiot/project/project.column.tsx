import { ListProjectsRequest, Project } from "@haivivi/aiot-sdk-ts";
import { Spin } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { UserProvider } from "src/features/pal-user";
import { ymdhms } from "src/lib/lang/time";

export type SearchValues = {
  createAt?: any;
} & ListProjectsRequest;

type ProjectColumnsProps = {
  search: SearchValues;
};

export const getProjectColumns = (props: ProjectColumnsProps): AdColumnsType<Project> => {
  return [
    {
      title: "项目 ID",
      dataIndex: "id",
      render: (_, record) => <Link to={`/aiot/projects/${record.key}/info`}>{record.id.slice(-6)}</Link>,
    },
    {
      title: "短 ID",
      dataIndex: "shortId",
    },
    {
      title: "项目名",
      dataIndex: "name",
    },
    {
      title: "创建时间",
      dataIndex: "createAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: props.search?._sort?.includes("createAt")
        ? props.search._sort === "createAt"
          ? "ascend"
          : "descend"
        : null,
    },
    {
      title: "更新时间",
      dataIndex: "updateAt",
      compute: ymdhms,
      sorter: true,
      defaultSortOrder: props.search?._sort?.includes("updateAt")
        ? props.search._sort === "updateAt"
          ? "ascend"
          : "descend"
        : null,
    },
    {
      title: "创建者",
      dataIndex: "owner",
      render: (owner) => (
        <UserProvider id={owner}>
          {({ result, loading }) => <Spin spinning={loading}>{result?.username || owner}</Spin>}
        </UserProvider>
      ),
    },
  ];
};

export const projectExportColumns: AdColumnsType<any> = [
  {
    title: "项目 ID",
    dataIndex: "id",
    key: "id",
  },
  {
    title: "短 ID",
    dataIndex: "shortId",
    key: "shortId",
  },
  {
    title: "项目名",
    dataIndex: "name",
    key: "name",
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    key: "createAt",
    compute: ymdhms,
    sorter: true,
  },
  {
    title: "更新时间",
    dataIndex: "updateAt",
    key: "updateAt",
    compute: ymdhms,
    sorter: true,
  },
  {
    title: "创建者",
    dataIndex: "ownerUsername",
    key: "ownerUsername",
  },
];
