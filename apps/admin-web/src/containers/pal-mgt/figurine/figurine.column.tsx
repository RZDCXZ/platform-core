import { Figurine, ListFigurineRequest } from "@haivivi/pal-sdk-ts";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { MediaAssetsDisplay } from "src/components/uploader";
import { ymdhms } from "src/lib/lang/time";

export const getFigurineColumns = ({
  search,
}: {
  search: {
    createAt?: any;
    id?: string;
  } & ListFigurineRequest;
}): AdColumnsType<Figurine> => [
  {
    title: "小塑像 ID",
    dataIndex: "id",
    render: (value) => <Link to={`/pal/setting/characters/figurines/${value}/info`}>{value.slice(-6)}</Link>,
  },
  {
    title: "小塑像名称",
    dataIndex: "name",
    compute: (name) => name || "--",
  },
  {
    title: "小塑像形象",
    dataIndex: "figure",
    render: (_, record) => <MediaAssetsDisplay assets={record?.figure} showFirstOnly={true} />,
  },
  {
    title: "小塑像封面",
    dataIndex: "cover",
    render: (_, record) => <MediaAssetsDisplay assets={record?.cover} showFirstOnly={true} />,
  },
  {
    title: "小塑像头像",
    dataIndex: "avatar",
    render: (_, record) => <MediaAssetsDisplay assets={record?.avatar} showFirstOnly={true} />,
  },
  {
    title: "角色名称",
    dataIndex: ["character", "name"],
    render: (value, record) =>
      record?.character ? (
        <Link to={`/pal/setting/characters/characters/${record.character.id}/info`}>{value}</Link>
      ) : null,
  },
  {
    title: "角色头像",
    dataIndex: ["character", "mediaAssets", "avatar"],
    render: (_, record) =>
      record?.character?.mediaAssets?.avatar ? (
        <MediaAssetsDisplay assets={record?.character?.mediaAssets?.avatar} showFirstOnly={true} />
      ) : null,
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("createAt")
      ? (search._sort as String) === "createAt"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "更新时间",
    dataIndex: "updateAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("updateAt") ? (search._sort === "updateAt" ? "ascend" : "descend") : null,
  },
];
