import { Input } from "antd";

import { SearchFormItem } from "src/components/antd/search-form";
import { AchievementTypeSelect, AchieveNameSelect } from "src/features/achievements";
import { AsyncUserSelect } from "src/features/pal-user";
import { validateMongoId } from "src/lib/validate";

export const AchievementSearchItems: SearchFormItem[] = [
  {
    label: "成就 ID",
    name: "id",
    element: <Input placeholder="请输入成就 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的成就 ID" }],
  },
  {
    label: "成就名",
    name: "name_like",
    element: <Input placeholder="请输入" allowClear />,
  },
  {
    label: "分类",
    name: "achievementTypeId",
    element: <AchievementTypeSelect placeholder="请选择" allowClear />,
  },
];

export const AchievementProgressSearchItems: SearchFormItem[] = [
  {
    label: "成就进度 ID",
    name: "id",
    element: <Input placeholder="请输入成就进度 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: "请输入有效的成就进度 ID" }],
  },
  {
    label: "用户",
    name: "uid",
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />,
  },
  {
    label: "成就名",
    name: "achieveName",
    element: <AchieveNameSelect allowClear />,
  },
  {
    label: "成就类别",
    name: "achieveType",
    element: <AchievementTypeSelect allowClear />,
  },
  {
    label: "虚拟设备",
    name: "virtualDeviceId",
    element: <Input placeholder="请输入虚拟设备ID" allowClear />,
  },
];
