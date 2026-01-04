import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { AsyncAdminUserSelect } from "src/features/admin-user";
import { StockTxnMethodSelect, StockTxnStatusSelect, StockTxnTypeSelect } from "src/features/stock-txn";
import { validateMongoId } from "src/lib/validate";

export const stockTxnSearchItems: SearchFormItem[] = [
  {
    label: "出入库记录ID",
    name: "id",
    element: <Input placeholder="出入库记录ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的出入库记录ID" }],
  },
  {
    label: "方法",
    name: "method",
    element: <StockTxnMethodSelect placeholder="请选择方法" allowClear />,
  },
  {
    label: "类型",
    name: "type",
    element: <StockTxnTypeSelect placeholder="请选择类型" allowClear />,
  },
  {
    label: "创建时间",
    name: "createAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: "完成时间",
    name: "completeAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: "操作员",
    name: "uid",
    element: <AsyncAdminUserSelect placeholder="请输入用户名" allowClear />,
  },
  {
    label: "导入状态",
    name: "status",
    element: <StockTxnStatusSelect placeholder="请选择导入状态" allowClear />,
  },
];
