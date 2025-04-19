import { Select } from 'antd';
import { useEffect, useState } from 'react';

import { channelStatusUiList, channelTypeUiList } from './dto';
import { listChannels } from './service';

export function ChannelStatusSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {channelStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
export function ChannelTypeSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {channelTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

export function ChannelSelect({ ...props }) {
  const [channels, setChannels] = useState([]);

  useEffect(() => {
    const fetchResourceLabel = async () => {
      const { result } = await listChannels({ sort: '-createAt', limit: 1000, withDeleted: true });
      setChannels(result);
    };
    fetchResourceLabel();
  }, []);
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {channels.map((item) => (
        <Select.Option key={item.id} value={item.id}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}
