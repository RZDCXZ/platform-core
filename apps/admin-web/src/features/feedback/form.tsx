import { Select } from 'antd';
import { SelectProps } from 'antd/lib';

import { feedbackTypeUiList } from './crud';

/**
 * 反馈类别选择
 * @param props SelectProps
 * @returns
 */
export function FeedbackTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="反馈类别" {...props}>
      {feedbackTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
