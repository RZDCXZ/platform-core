import { Flex } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-editable-table";
import { AssetDisplay } from "src/components/uploader";
import { ListResourceQuery, Resource } from "src/features/resource";
import { ymdhms } from "src/lib/lang/time";

export type ListRequest = ListResourceQuery;

export type SearchValues = {
  createAt?: any;
} & ListRequest;

type ResourceColumnsProps = {
  search: SearchValues;
};

export const getResourceColumns = (props: ResourceColumnsProps): AdColumnsType<Resource> => {
  const { search } = props;
  return [
    {
      title: "资源 ID",
      dataIndex: "id",
      render: (id) => <Link to={id}>{id.slice(-6)}</Link>,
    },
    {
      title: "资源",
      dataIndex: "name",
      render: (name, resource) => (
        <Flex wrap="nowrap" align="center" gap="small">
          {resource.url && <AssetDisplay file={{ type: resource.contentType, url: resource.url }} preview={false} />}
          {name}
        </Flex>
      ),
    },
    {
      title: "合作伙伴",
      dataIndex: "partner",
      width: 160,
      render: (val) => val?.name || "--",
    },
    {
      title: "资源 KEY",
      dataIndex: "key",
      width: 160,
    },
    {
      title: "标签",
      dataIndex: "labels",
      render: (val) => val.map((v) => v.name).join("; ") || "--",
    },
    {
      title: "文件类型",
      dataIndex: "contentType",
      width: 160,
    },
    {
      title: "创建时间",
      dataIndex: "createAt",
      compute: ymdhms,
      width: 300,
      sorter: true,
      defaultSortOrder: search?.sort ? (search.sort === "createAt" ? "ascend" : "descend") : null,
    },
    {
      title: "更新时间",
      dataIndex: "updateAt",
      compute: ymdhms,
      width: 300,
      sorter: true,
      defaultSortOrder: search?.sort ? (search.sort === "updateAt" ? "ascend" : "descend") : null,
    },
  ];
};
