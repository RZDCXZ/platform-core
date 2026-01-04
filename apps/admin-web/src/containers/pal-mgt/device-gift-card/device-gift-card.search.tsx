import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { CampaignSelect } from "src/features/campaigns";
import { AsyncUserSelect } from "src/features/pal-user";
import { validateMongoId } from "src/lib/validate";

export const deviceGiftCardSearchItems: SearchFormItem[] = [
  {
    label: "code",
    name: "code",
    element: <Input placeholder="请输入code" allowClear />,
  },
  {
    label: "促销名",
    name: "campaignId",
    element: <CampaignSelect placeholder="请选择" allowClear />,
  },
  {
    label: "标签",
    name: "tags",
    element: <Input placeholder="请输入标签" allowClear />,
  },
  {
    label: "使用者",
    name: "uid",
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />,
  },
  {
    label: "设备 SN",
    name: "sn",
    element: <Input placeholder="请输入设备 SN" allowClear />,
  },
  {
    label: "虚拟设备 ID",
    name: "virtualDeviceId",
    element: <Input placeholder="请输入虚拟设备 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的虚拟设备 ID" }],
  },
  {
    label: "订单 ID",
    name: "orderId",
    element: <Input placeholder="请输入订单 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的订单 ID" }],
  },
];
