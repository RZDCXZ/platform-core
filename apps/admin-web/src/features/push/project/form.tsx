import { Select } from 'antd';
import { useEffect, useState } from 'react';

import { pushProjectStatusUiList } from './dto';
import { listPushProjects } from './service';

export function PushProjectStatusSelect({ ...props }) {
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {pushProjectStatusUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

export function ProjectSelect({ ...props }) {
  const [projects, setprojects] = useState([]);

  useEffect(() => {
    const fetchResourceLabel = async () => {
      const { result } = await listPushProjects({ sort: '-createAt', limit: 1000, withDeleted: true });
      setprojects(result);
    };
    fetchResourceLabel();
  }, []);
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props}>
      {projects.map((item) => (
        <Select.Option key={item.id} value={item.id}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}
