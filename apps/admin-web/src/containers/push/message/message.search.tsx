import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { DeleteStatusSelect } from "src/features/push/common";
import { ChannelTypeSelect, MessageStatusSelect } from "src/features/push/message";
import { ProjectSelect } from "src/features/push/project";
import { validateMongoId } from "src/lib/validate";

export const messageSearchItems: SearchFormItem[] = [
  {
    label: "消息 ID",
    name: "id",
    element: <Input placeholder="请输入消息 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的ID" }],
  },
  {
    label: "所属项目",
    name: "projectId",
    element: <ProjectSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: "消息标题",
    name: "title",
    element: <Input placeholder="请输入消息标题" allowClear />,
  },
  {
    label: "消息标签",
    name: "tags",
    element: <Input placeholder="请输入消息标签" allowClear />,
  },
  {
    label: "渠道类型",
    name: "channelTypes",
    element: <ChannelTypeSelect placeholder="请选择" allowClear defaultfirst={undefined} mode="multiple" />,
  },
  {
    label: "状态",
    name: "messageStatus",
    element: <MessageStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} mode="multiple" />,
  },
  {
    label: "是否删除",
    name: "isDeleted",
    element: <DeleteStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: "计划发送时间",
    name: "scheduledAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: "过期时间",
    name: "expiresAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: "创建时间",
    name: "createAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
