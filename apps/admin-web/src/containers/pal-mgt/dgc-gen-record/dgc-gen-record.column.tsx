import { DgcGenRecord, DgcGenRecordStatus } from "@haivivi/pal-sdk-ts";
import { Button } from "antd";

import { AdColumnsType } from "src/components/antd/ad-table";
import { ymdhms } from "src/lib/lang/time";

export const downloadColoumns = [
  { title: "礼品卡code", dataIndex: "code" },
  { title: "促销名", dataIndex: ["campaign", "name"] },
  { title: "标签", dataIndex: "tags", compute: (tags) => tags.join(";") },
  { title: "促销有效期", dataIndex: ["campaign", "expireAt"], compute: (value) => ymdhms(value) },
];

export const GenRecordsColumns = (props): AdColumnsType<DgcGenRecord> => [
  {
    title: "促销名",
    dataIndex: ["campaign", "name"],
  },
  {
    title: "创建数量",
    dataIndex: "quantity",
  },
  {
    title: "创建日期",
    dataIndex: "createAt",
    compute: (value) => ymdhms(value),
    sorter: true,
    defaultSortOrder: props.search?._sort ? (props.search._sort === "createAt" ? "ascend" : "descend") : null,
  },
  {
    title: "操作",
    render: (text, record) => {
      const { status } = record;
      switch (status) {
        case DgcGenRecordStatus.DOING:
          return "生成中";
        case DgcGenRecordStatus.DONE:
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
              下载表格
            </Button>
          );
        case DgcGenRecordStatus.ERROR:
          return "生成失败";
        default:
          return "--";
      }
    },
  },
];
