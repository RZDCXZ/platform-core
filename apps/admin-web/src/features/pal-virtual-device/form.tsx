import { Select, SelectProps } from 'antd';

import { BooleanUiList, familyMemberRelationshipUiList, genderUiList } from './crud';

/**
 * 性别选择
 * @param props SelectProps
 * @returns
 */
export function GenderSelector(props: SelectProps) {
  return (
    <Select placeholder="性别类型" {...props}>
      {genderUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 关系选择
 * @param props SelectProps
 * @returns
 */
export function FamilyMemberRelationshipSelector(props: SelectProps) {
  return (
    <Select placeholder="关系类型" {...props}>
      {familyMemberRelationshipUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 是与否选择
 * @param props SelectProps
 * @returns
 */
export function BooleanSelector(props: SelectProps) {
  return (
    <Select placeholder="请选择" {...props}>
      {BooleanUiList.map((item) => (
        <Select.Option key={String(item.value)} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
