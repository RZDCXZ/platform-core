import { Select, Space } from "antd";
import React from "react";

interface LanguageSelectorProps {
  className?: string;
  defaultValue: string;
  options: Array<any>;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({
  className,
  defaultValue,
  options,
  onChange,
  disabled,
}) => {
  return (
    <Space className={className}>
      <div>切换语言前，请先保存</div>
      <Select
        defaultValue={defaultValue}
        options={options}
        style={{ width: 150 }}
        onChange={onChange}
        disabled={disabled}
      />
    </Space>
  );
};

export default LanguageSelector;
