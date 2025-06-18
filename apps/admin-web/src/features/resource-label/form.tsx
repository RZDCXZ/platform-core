import { Select } from 'antd';
import { useEffect, useState } from 'react';

import { listResourceLabel } from './service';

export function LabelSelect({ ...props }) {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    const fetchResourceLabel = async () => {
      const { result } = await listResourceLabel({ sort: '-createAt', limit: 1000 });
      setOptions(result);
    };
    fetchResourceLabel();
  }, []);
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" mode="multiple" {...props}>
      {options.map((item) => (
        <Select.Option key={item.id} value={item.id}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}
