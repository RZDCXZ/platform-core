import { Select } from 'antd';
import { useEffect, useState } from 'react';

// eslint-disable-next-line
import { listPushProjects } from '../project';
// eslint-disable-next-line
import { type DevicePlatform } from './types';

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

export function PlatformSelect({ ...props }) {
  const platformOptions: { label: string; value: DevicePlatform }[] = [
    { label: 'iOS', value: 'iOS' },
    { label: 'Android', value: 'Android' },
    { label: 'HarmonyOS', value: 'HarmonyOS' },
  ];

  return (
    <Select
      placeholder="请选择"
      {...props}
      onChange={(value, option) => {
        if (props.onChange) {
          props.onChange(value ?? null, option);
        }
      }}
    >
      {platformOptions.map((option) => (
        <Select.Option key={option.value} value={option.value}>
          {option.label}
        </Select.Option>
      ))}
    </Select>
  );
}
