import { FigurineCardGenRecord, FigurineCardGenRecordStatus } from "@haivivi/pal-sdk-ts";
import { Button } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { MediaAssetsDisplay } from "src/components/uploader";
import { ymdhms } from "src/lib/lang/time";

export const downloadColoumns = [
  { title: "F卡 code", dataIndex: "code" },
  { title: "F卡 ID", dataIndex: "id" },
];

export const getFigurineCardGenRecordColumns = (props): AdColumnsType<FigurineCardGenRecord> => [
  {
    title: "生成记录 ID",
    dataIndex: "id",
  },
  {
    title: "数量",
    dataIndex: "quantity",
  },
  {
    title: "备注",
    dataIndex: "description",
  },
  {
    title: "小塑像 ID",
    dataIndex: ["figurine", "id"],
    render: (value, record) => {
      return value ? (
        <Link to={`/pal/setting/characters/figurines/${record?.figurine?.id}/info`}>{value.slice(-6)}</Link>
      ) : (
        <>--</>
      );
    },
  },
  {
    title: "小塑像形象",
    dataIndex: ["figurine", "figure"],
    render: (_, record) => <MediaAssetsDisplay assets={record?.figurine?.figure} showFirstOnly={true} />,
  },
  {
    title: "角色名称",
    dataIndex: ["figurine", "character", "name"],
    render: (value, record) => (
      <Link to={`/pal/setting/characters/characters/${record?.figurine?.character?.id}/info`}>{value}</Link>
    ),
  },
  {
    title: "角色头像",
    dataIndex: ["figurine", "character", "mediaAssets", "avatar"],
    render: (_, record) => (
      <MediaAssetsDisplay assets={record?.figurine?.character?.mediaAssets?.avatar} showFirstOnly={true} />
    ),
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: props.search?._sort ? (props.search._sort === "createAt" ? "ascend" : "descend") : null,
  },
  {
    title: "更新时间",
    dataIndex: "updateAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: props.search._sort ? (props.search._sort === "updateAt" ? "ascend" : "descend") : null,
  },
  {
    title: "操作",
    render: (text, record) => {
      const { status } = record;
      switch (status) {
        case FigurineCardGenRecordStatus.DOING:
          return "生成中";
        case FigurineCardGenRecordStatus.DONE:
          return (
            <Button
              type="link"
              style={{
                padding: 0,
              }}
              onClick={() => {
                props.download?.(record.id, record.createAt, record.quantity);
              }}
            >
              下载
            </Button>
          );
        case FigurineCardGenRecordStatus.ERROR:
          return "生成失败";
        default:
          return "--";
      }
    },
  },
];
