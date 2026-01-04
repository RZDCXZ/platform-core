import type { ColumnsType } from "antd/es/table";

const formatter = Intl.NumberFormat("en-US");

export interface DataType {
  key: React.Key;
  topic: string;
  customs: number;
  growth: number;
}

const columns: ColumnsType<DataType> = [
  {
    title: "排名",
    align: "center",
    width: 80,
    render: (text, record, index) => {
      return `${index + 1}`;
    },
  },
  {
    title: "话题关键字",
    align: "center",
    dataIndex: "topic",
    width: 150,
  },
  {
    title: "用户数",
    align: "center",
    dataIndex: "customs",
    sorter: (a, b) => {
      return a.customs - b.customs;
    },
    render: (text) => {
      return formatter.format(text);
    },
  },
  {
    title: "周涨幅",
    align: "center",
    dataIndex: "growth",
    sorter: (a, b) => {
      return a.growth - b.growth;
    },
    render: (text) => {
      return `${text}%`;
    },
  },
];

export default columns;
