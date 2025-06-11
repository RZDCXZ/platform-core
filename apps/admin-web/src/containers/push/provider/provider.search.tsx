import { DatePicker, Input } from 'antd';

import { SearchFormItem } from 'src/components/antd/search-form';
import { ChannelTypeSelect } from 'src/features/push/channel';
import { DeleteStatusSelect } from 'src/features/push/common';
import { ProjectSelect } from 'src/features/push/project';
import { ProviderStatusSelect, ProviderTypeSelect } from 'src/features/push/provider';
import { validateMongoId } from 'src/lib/validate';

export const providerSearchItems: SearchFormItem[] = [
  {
    label: '提供商 ID',
    name: 'id',
    element: <Input placeholder="请输入提供商 ID" allowClear />,
    rules: [{ validator: validateMongoId, message: '请输入有效的ID' }],
  },
  {
    label: '所属项目',
    name: 'projectId',
    element: <ProjectSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '提供商名称',
    name: 'name_like',
    element: <Input placeholder="请输入提供商名称" allowClear />,
  },
  {
    label: '提供商类型',
    name: 'type',
    element: <ProviderTypeSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '渠道类型',
    name: 'channelType',
    element: <ChannelTypeSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },

  {
    label: '通道状态',
    name: 'status',
    element: <ProviderStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '是否删除',
    name: 'isDeleted',
    element: <DeleteStatusSelect placeholder="请选择" allowClear defaultfirst={undefined} />,
  },
  {
    label: '创建时间',
    name: 'createAt',
    element: (
      <DatePicker.RangePicker allowClear showTime placeholder={['开始时间', '结束时间']} format="YYYY-MM-DD HH:mm" />
    ),
  },
];
