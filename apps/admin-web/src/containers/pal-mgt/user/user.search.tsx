import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { DistrictSelect } from 'src/features/district';
import { ScopeSelect } from 'src/features/pal-user/form';
import { validateMongoId } from 'src/lib/validate';

export const userSearchItems: SearchFormItem[] = [
  {
    label: '用户 ID',
    name: 'id',
    element: <Input placeholder="请输入用户 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的用户 ID' }],
  },
  {
    label: '用户来源',
    name: 'scope',
    element: <ScopeSelect placeholder="请选择用户来源" allowClear />,
  },
  {
    label: '手机号',
    name: 'phone',
    element: <Input placeholder="请输入手机号" allowClear />,
  },
  {
    label: '邮箱',
    name: 'email',
    element: <Input placeholder="请输入邮箱" allowClear />,
    rules: [{ type: 'email', message: '请输入有效的邮箱' }],
  },
  {
    label: '地区',
    name: 'registerRegion',
    element: <DistrictSelect placeholder="请选择所在地区" allowClear />,
  },
  {
    label: '用户昵称',
    name: 'nickname_like',
    element: <Input placeholder="请输入用户昵称" allowClear />,
  },
];
