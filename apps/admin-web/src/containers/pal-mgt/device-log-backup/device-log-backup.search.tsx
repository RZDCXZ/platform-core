import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { DeviceLogSourceSelect, DeviceLogTypeSelect } from 'src/features/device-log';
import { DeviceLogBackupStatusSelect } from 'src/features/device-log-backup';
import { AsyncUserSelect } from 'src/features/pal-user';
import { validateMongoId } from 'src/lib/validate';

export const deviceLogBackupSearchItems: SearchFormItem[] = [
  {
    label: '发生时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
  {
    label: '状态',
    name: 'status',
    element: <DeviceLogBackupStatusSelect />,
  },
  {
    label: '设备系列',
    name: 'deviceSeries',
    element: <Input placeholder="请输入设备系列" allowClear />,
  },
  {
    label: '类别',
    name: 'types',
    element: <DeviceLogTypeSelect mode="multiple" placeholder="请选择日志类别" allowClear />,
  },
  {
    label: '所属用户',
    name: 'userId',
    element: <AsyncUserSelect placeholder="请输入用户 ID /手机号(不含区号)/邮箱" allowClear />,
  },
  {
    label: '来源',
    name: 'source',
    element: <DeviceLogSourceSelect placeholder="请选择日志来源" allowClear />,
  },
  {
    label: '用户',
    name: 'userIds',
    element: <Input placeholder="请输入用户ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的用户ID' }],
  },
  {
    label: '虚拟设备',
    name: 'virtualDeviceIds',
    element: <Input placeholder="请输入虚拟设备ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的虚拟设备ID' }],
  },
  {
    label: '物理设备',
    name: 'gearIds',
    element: <Input placeholder="请输入物理设备ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的物理设备ID' }],
  },
  {
    label: '角色',
    name: 'characterIds',
    element: <Input placeholder="请输入角色ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的角色ID' }],
  },
  {
    label: '报告',
    name: 'reportIds',
    element: <Input placeholder="请输入报告ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的报告ID' }],
  },
  {
    label: '成就',
    name: 'achievementIds',
    element: <Input placeholder="请输入成就ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的成就ID' }],
  },
  {
    label: '成就类别',
    name: 'achievementTypeIds',
    element: <Input placeholder="请输入成就类别ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的成就类别ID' }],
  },
  {
    label: '成就进度',
    name: 'achievementProgressIds',
    element: <Input placeholder="请输入成就进度ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的成就进度ID' }],
  },
  {
    label: '聊天主题',
    name: 'chatTopicIds',
    element: <Input placeholder="请输入聊天主题ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的聊天主题ID' }],
  },
  {
    label: 'UFT',
    name: 'userFigurineTokenIds',
    element: <Input placeholder="请输入UFT ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的 UFT ID' }],
  },
];
