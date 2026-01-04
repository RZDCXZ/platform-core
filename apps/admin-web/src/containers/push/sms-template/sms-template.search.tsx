import { DatePicker, Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { DeleteStatusSelect } from "src/features/push/common";
import { ProjectSelect } from "src/features/push/project";
import { SMSTemplateTypeSelect } from "src/features/push/sms-template";
import { validateMongoId } from "src/lib/validate";

export const smsTemplateSearchItems: SearchFormItem[] = [
  {
    label: "模版 ID",
    name: "id",
    element: <Input placeholder="请输入模版 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的ID" }],
  },
  {
    label: "所属项目",
    name: "projectId",
    element: <ProjectSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: "提供商 ID",
    name: "providerId",
    element: <Input placeholder="请输入提供商 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的ID" }],
  },
  {
    label: "提供商模版 ID",
    name: "providerTemplateId",
    element: <Input placeholder="请输入提供商模版 ID" allowClear />,
  },
  {
    label: "模版名称",
    name: "name_like",
    element: <Input placeholder="请输入模版名称" allowClear />,
  },

  {
    label: "模版类型",
    name: "type",
    element: <SMSTemplateTypeSelect placeholder="请选择" allowClear defaultfirst={undefined} mode="multiple" />,
  },
  {
    label: "是否删除",
    name: "isDeleted",
    element: <DeleteStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: "短信签名 ID",
    name: "smsSignatureId",
    element: <Input placeholder="请输入短信签名 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的ID" }],
  },
  {
    label: "创建时间",
    name: "createAt",
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={["开始时间", "结束时间"]} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
