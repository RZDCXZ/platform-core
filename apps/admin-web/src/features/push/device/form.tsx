import { Select } from 'antd';
import { useEffect, useState } from 'react';

import { listPushProjects } from '../project';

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
        <Select.Option key={item.key} value={item.key}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}
