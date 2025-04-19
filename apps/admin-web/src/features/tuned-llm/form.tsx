import { Select } from 'antd';
import { SelectProps } from 'antd/es/select';
import { useId } from 'react';

import { useTunedLLMList } from './crud';

/**
 * 预训练大模型选择
 * @param props SelectProps
 * @returns
 */
export const TunedLLMSelect: React.FC<SelectProps> = (props) => {
  const [{ loading, result: tunedLLMs = [], fetched }] = useTunedLLMList({ _limit: 1000 });
  const baseKey = useId();
  const _props: SelectProps & { key?: string } = {
    showSearch: true,
    optionFilterProp: 'children',
    ...props,
    popupMatchSelectWidth: false,
    loading: !fetched || loading,
    disabled: !fetched,
    placeholder: !fetched ? '加载中...' : props.placeholder || '预训练大模型',
    defaultValue: !fetched ? undefined : props.defaultValue,
    key: !fetched ? `${baseKey}_loading` : baseKey,
  };

  return (
    <Select {..._props}>
      {tunedLLMs.map((llm) => (
        <Select.Option key={llm.id} value={llm.id}>
          {llm.name}
        </Select.Option>
      ))}
    </Select>
  );
};
