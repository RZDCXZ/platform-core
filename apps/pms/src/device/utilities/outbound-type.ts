import { StockTxnOutboundType } from "src/stock-txn";

export const outboundTypeMap = [
  {
    value: StockTxnOutboundType.RETAIL,
    text: "零售",
  },
  {
    value: StockTxnOutboundType.WHOLESALE,
    text: "批发",
  },
];
export const toOutboundTypeValue = (text: string) =>
  outboundTypeMap.find((item) => item.text === text)?.value;
