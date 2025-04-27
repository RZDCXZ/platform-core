import { Select, SelectProps, Tag } from 'antd';

import { ROLES } from 'src/config';

export function RoleSelect(props: SelectProps) {
  const tagRender = ({ label, closable, onClose }) => {
    const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
      event.preventDefault();
      event.stopPropagation();
    };
    return (
      <Tag onMouseDown={onPreventMouseDown} closable={closable} onClose={onClose} style={{ marginRight: 3 }}>
        {label}
      </Tag>
    );
  };

  return (
    <Select
      placeholder="角色标签"
      mode="multiple"
      showSearch
      optionFilterProp="children"
      tagRender={tagRender}
      {...props}
    >
      {ROLES.map((role) => (
        <Select.Option key={role} value={role}>
          {role}
        </Select.Option>
      ))}
    </Select>
  );
}
