import { Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { AsyncCharacterSelect } from 'src/features/character';
import { AsyncChatTopicSelect } from 'src/features/chat-topic';
import { AsyncUserSelect } from 'src/features/pal-user';

export const virtualDeviceSearchItems: SearchFormItem[] = [
  {
    label: '用户',
    name: 'uid',
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" />,
  },
  {
    label: '虚拟设备名',
    name: 'name_like',
    element: <Input placeholder="请输入" allowClear />,
  },
  {
    label: '物理设备SN',
    name: 'deviceSn',
    element: <Input placeholder="请输入物理设备SN" allowClear />,
  },
  {
    label: '绑定角色',
    name: 'characterId',
    element: <AsyncCharacterSelect placeholder="请选择绑定角色" />,
  },
  {
    label: '绑定聊天主题',
    name: 'chatTopicId',
    element: <AsyncChatTopicSelect placeholder="请选择绑定聊天主题" />,
  },
];
