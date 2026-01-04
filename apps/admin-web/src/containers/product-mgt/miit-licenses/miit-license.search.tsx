import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { validateMongoId } from "src/lib/validate";

export const miitLicenseSearchItems: SearchFormItem[] = [
  {
    label: "入网许可ID",
    name: "id",
    element: <Input placeholder="请输入入网许可ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的入网许可ID" }],
  },
  {
    label: "IMEI",
    name: "imei",
    element: <Input placeholder="请输入IMEI" allowClear />,
  },
  {
    label: "创建时间",
    name: "createAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: "入网许可号",
    name: "licenseNumber",
    element: <Input placeholder="请输入入网许可号" allowClear />,
  },
  {
    label: "型号",
    name: "model",
    element: <Input placeholder="请输入型号" allowClear />,
  },
];
