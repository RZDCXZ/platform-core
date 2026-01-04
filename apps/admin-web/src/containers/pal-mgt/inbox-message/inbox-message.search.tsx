import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { InboxMessageStatusSelector } from "src/features/inbox-message";
import { AsyncUserSelect } from "src/features/pal-user";
import { PublishMessageTypeSelector } from "src/features/publish-message";
import { validateMongoId } from "src/lib/validate";

export const inboxMessageSearchItems: SearchFormItem[] = [
  {
    label: "站内信ID",
    name: "id",
    element: <Input placeholder="请输入站内信ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的站内信ID" }],
  },
  {
    label: "标题",
    name: "title_like",
    element: <Input placeholder="请输入标题" allowClear />,
  },
  {
    label: "收件人",
    name: "uid",
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />,
  },
  {
    label: "类型",
    name: "type",
    element: <PublishMessageTypeSelector placeholder="请选择类型" allowClear />,
  },
  {
    label: "状态",
    name: "status",
    element: <InboxMessageStatusSelector placeholder="请选择状态" allowClear />,
  },
  {
    label: "创建时间",
    name: "createAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
