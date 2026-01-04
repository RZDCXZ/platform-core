import { ColorPicker } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { ListResourceLabelQuery, ResourceLabel } from "src/features/resource-label";
import { ymdhms } from "src/lib/lang/time";

export type ListRequest = ListResourceLabelQuery;

export type SearchValues = {
  createAt?: any;
} & ListRequest;

type ResourceLabelColumnsProps = {
  search: SearchValues;
};

export const getResourceLabelColumns = (props: ResourceLabelColumnsProps): AdColumnsType<ResourceLabel> => {
  const { search } = props;
  return [
    {
      title: "标签名",
      dataIndex: "name",
      render: (name, resource) => <Link to={resource.id}>{name}</Link>,
    },
    {
      title: "合作伙伴",
      dataIndex: "partner",
      render: (val) => val?.name || "--",
    },
    {
      title: "标签 KEY",
      dataIndex: "key",
      render: (val) => val || "--",
    },
    {
      title: "颜色",
      dataIndex: "color",
      render: (color) => <ColorPicker defaultValue={color} disabled />,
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
