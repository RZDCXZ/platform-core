import { Radio, RadioGroupProps, Select, SelectProps } from "antd";

import { genderUiList } from "./gender";

/**
 * 性别选择
 * @param props RadioGroupProps
 * @returns
 */
export function GenderRadio(props: RadioGroupProps) {
  return (
    <Radio.Group {...props}>
      {genderUiList.map((item) => (
        <Radio key={item.value} value={item.value}>
          {item.text}
        </Radio>
      ))}
    </Radio.Group>
  );
}

export const GenderSelect: React.FC<SelectProps> = (props) => {
  return (
    <Select {...props} popupMatchSelectWidth={false}>
      {genderUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
};
