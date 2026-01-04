import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { AsyncUserSelect } from "src/features/pal-user";
import { UserCheckInRecordTypeSelect } from "src/features/user-checkin";
import { validateMongoId } from "src/lib/validate";

export const userCheckInSearchItems: SearchFormItem[] = [
  {
    label: "记录ID",
    name: "id",
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的记录ID" }],
  },
  {
    label: "用户",
    name: "userId",
    element: <AsyncUserSelect placeholder="请输入" />,
  },
  {
    label: "打卡时间",
    name: "checkInAt",
    element: <DatePicker.RangePicker allowClear showTime={false} placeholder={["开始", "结束"]} format="YYYY-MM-DD" />,
  },
  {
    label: "类型",
    name: "type",
    element: <UserCheckInRecordTypeSelect placeholder="请选择" allowClear />,
  },
];
