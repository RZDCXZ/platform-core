import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { GearCheckInRecordTypeSelect } from 'src/features/gear-checkin';
import { AsyncUserSelect } from 'src/features/pal-user';
import { validateMongoId } from 'src/lib/validate';

export const gearCheckInSearchItems: SearchFormItem[] = [
  {
    label: '记录ID',
    name: 'id',
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的记录ID' }],
  },
  {
    label: '设备ID',
    name: 'gearId',
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的设备ID' }],
  },
  {
    label: '用户',
    name: 'userId',
    element: <AsyncUserSelect placeholder="请输入" />,
  },
  {
    label: '虚拟设备ID',
    name: 'virtualDeviceId',
    element: <Input placeholder="请输入" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的虚拟设备ID' }],
  },
  {
    label: '打卡时间',
    name: 'checkInAt',
    element: <DatePicker.RangePicker allowClear showTime={false} placeholder={['开始', '结束']} format="YYYY-MM-DD" />,
  },
  {
    label: '类型',
    name: 'type',
    element: <GearCheckInRecordTypeSelect placeholder="请选择" allowClear />,
  },
];
