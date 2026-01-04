import { User } from "@haivivi/auth-sdk-ts";
import { StockTxn } from "@haivivi/pms-sdk-ts";
import { Button, Flex } from "antd";

import { AdColumnsType } from "src/components/antd/ad-table";
import { toStockTxnMethodText, toStockTxnStatusText, toStockTxnTypeText } from "src/features/stock-txn";
import { ymdhms } from "src/lib/lang/time";
import { ExpanStockTxn } from "src/services";

import { StockTxnSearchValues } from "./stock-txn-list.page";

export const getStockTxnColumns = ({
  onShowExceptions,
  search,
}: {
  onShowExceptions: (stockTxn: ExpanStockTxn) => void;
  search: StockTxnSearchValues;
}): AdColumnsType<StockTxn> => [
  {
    title: "出入库记录ID",
    dataIndex: "id",
  },
  {
    title: "方法",
    dataIndex: "method",
    compute: toStockTxnMethodText,
  },
  {
    title: "出入库类型",
    dataIndex: "type",
    compute: toStockTxnTypeText,
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search?._sort?.includes("createAt")
      ? search._sort === "-createAt"
        ? "descend"
        : "ascend"
      : null,
  },
  {
    title: "完成时间",
    dataIndex: "completeAt",
    compute: ymdhms,
    sorter: true,
    defaultSortOrder: search?._sort?.includes("completeAt")
      ? search._sort === "-completeAt"
        ? "descend"
        : "ascend"
      : null,
  },
  {
    title: "操作员",
    dataIndex: "user",
    compute: (user: User) => user?.username || user?.nickname,
  },
  {
    title: "操作IP地址",
    dataIndex: "operateIp",
  },
  {
    title: "状态",
    dataIndex: "status",
    compute: toStockTxnStatusText,
  },
  {
    title: "错误信息",
    render: (record: StockTxn) => {
      return (
        <Flex gap="small" align="center" wrap="nowrap">
          <Button type="link" disabled={Boolean(!record.exceptions.length)} onClick={() => onShowExceptions(record)}>
            查看
          </Button>
        </Flex>
      );
    },
  },
  {
    title: "下载",
    render: (record: StockTxn) => {
      return (
        <Flex gap="small" align="center" wrap="nowrap">
          <Button
            type="link"
            target="_blank"
            href={record.fileRequest?.url}
            disabled={Boolean(!record.fileRequest || !record.fileRequest.url)}
          >
            下载
          </Button>
        </Flex>
      );
    },
  },
  {
    title: "备注",
    dataIndex: "notes",
  },
];
