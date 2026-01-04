import { Device, StockTxn } from "@haivivi/pms-sdk-ts";
import { Button, Flex } from "antd";

import { AdColumnsType } from "src/components/antd/ad-table";
import { toDeviceStockStatusText, toStockTypeText } from "src/features/stock";
import { ymdhms } from "src/lib/lang/time";

import { StockSearchValues } from "./stock.page";
import { StockOpenDrawerParams } from "./type";

type ColumnsProps = {
  onShowDetails?: (txn: StockTxn) => void;
  onShow?: (params: StockOpenDrawerParams) => void;
  onSubmit?: (id: string) => void;
  search: StockSearchValues;
};

export const getStockColumns = (props: ColumnsProps): AdColumnsType<Device> => [
  {
    title: "设备sn",
    dataIndex: "sn",
  },
  {
    title: "PMS状态",
    dataIndex: ["stockState", "status"],
    compute: toDeviceStockStatusText,
  },
  {
    title: "经销商",
    dataIndex: ["stockState", "reseller", "name"],
  },
  {
    title: "类型",
    dataIndex: ["stockState", "outboundType"],
    compute: toStockTypeText,
  },
  {
    title: "最近出入库时间",
    dataIndex: ["stockState", "updateAt"], // dataIndex 按这个写法已经无法取出数据
    sorter: true,
    defaultSortOrder: props.search._sort ? (props.search._sort === "stockState.updateAt" ? "ascend" : "descend") : null,
    compute: ymdhms,
  },
  {
    title: "最近出入库记录",
    render: (_, record) => (
      <Flex gap="small" align="center" wrap="nowrap">
        <Button
          type="link"
          onClick={() => props.onShowDetails(record?.stockState?.lastStockTxn as StockTxn)}
          disabled={!record?.stockState?.lastStockTxn}
        >
          查看
        </Button>
      </Flex>
    ),
  },
  {
    title: "操作",
    render: (_, record) => {
      return (
        <Flex gap="small" align="center" wrap="nowrap">
          <Button type="link" onClick={() => props.onShow?.({ id: record.id, type: "out" })}>
            出库
          </Button>
          <Button type="link" onClick={() => props.onShow?.({ id: record.id, type: "in" })}>
            入库
          </Button>
        </Flex>
      );
    },
  },
];

export type BoundColumnsType = {
  sn: string;
  reseller?: string;
  outboundType?: string;
};

export const boundColumns: AdColumnsType<BoundColumnsType> = [
  {
    title: "设备sn",
    dataIndex: "sn",
  },
  {
    title: "经销商",
    dataIndex: "reseller",
  },
  {
    title: "类型",
    dataIndex: "outboundType",
  },
];
