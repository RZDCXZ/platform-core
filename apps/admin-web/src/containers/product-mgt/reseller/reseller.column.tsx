import { ListResellerRequest, Reseller, StockTxn } from "@haivivi/pms-sdk-ts";
import { Button } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { ymdhms } from "src/lib/lang/time";

type ColumnsProps = {
  onShow?: (txn: StockTxn) => void;
  search: ListResellerRequest;
};

export const getResellerColumns = (props: ColumnsProps): AdColumnsType<Reseller> => {
  const { onShow } = props;
  return [
    {
      title: "经销商id",
      dataIndex: "id",
      render: (value) => <Link to={`/product-mgt/settings/reseller/${value}/info`}>{value.slice(-6)}</Link>,
    },
    {
      title: "经销商名",
      dataIndex: "name",
    },
    {
      title: "描述",
      dataIndex: "description",
    },
    {
      title: "商业单位",
      dataIndex: "bu",
    },
    {
      title: "最近出库数量",
      dataIndex: "lastOutboundQty",
    },
    {
      title: "最近出库时间",
      dataIndex: "lastOutboundAt",
      sorter: true,
      defaultSortOrder: props.search._sort
        ? (props.search._sort as String) === "lastOutboundAt"
          ? "ascend"
          : "descend"
        : null,
      render: (value) => {
        return value ? <>{ymdhms(value)}</> : <>--</>;
      },
    },
    {
      title: "总出库数量",
      dataIndex: "totalOutboundQty",
    },
    {
      title: "最近出库记录",
      dataIndex: "lastOutboundTxn",
      render: (value) => (
        <Button onClick={() => onShow(value)} disabled={!value} type="link">
          查看
        </Button>
      ),
    },
  ];
};

export const exportColumns: AdColumnsType<Reseller> = [
  {
    title: "经销商id",
    dataIndex: "id",
  },
  {
    title: "经销商名",
    dataIndex: "name",
  },
  {
    title: "描述",
    dataIndex: "description",
  },
  {
    title: "商业单位",
    dataIndex: "bu",
  },
  {
    title: "最近出库数量",
    dataIndex: "lastOutboundQty",
  },
  {
    title: "最近出库时间",
    dataIndex: "totalOutboundQty",
    render: (value) => {
      return value ? <>{ymdhms(value)}</> : <>--</>;
    },
  },
  {
    title: "总出库数量",
    dataIndex: "totalOutboundQty",
  },
];

export const importColumns: AdColumnsType<Reseller> = [
  {
    title: "经销商名",
    dataIndex: "name",
  },
  {
    title: "描述",
    dataIndex: "description",
  },
  {
    title: "商业单位",
    dataIndex: "bu",
  },
];
