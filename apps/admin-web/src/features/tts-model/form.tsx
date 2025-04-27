import { Select } from 'antd';
import type { SelectProps } from 'antd';
import { useId } from 'react';

import { useTTSModelList } from './crud';

/**
 * 声音模型选择
 * @param props SelectProps
 * @returns
 */
export function TTSModelSelect(props: SelectProps) {
  const [{ fetched, loading, result: models = [] }] = useTTSModelList({ _limit: 1000 });
  const baseKey = useId();
  const _props: SelectProps & { key?: string } = {
    showSearch: true,
    optionFilterProp: 'children',
    ...props,
    popupMatchSelectWidth: false,
    loading: !fetched || loading,
    disabled: !fetched,
    placeholder: !fetched ? '加载中...' : props.placeholder || '语音模型',
    defaultValue: !fetched ? undefined : props.defaultValue,
    key: !fetched ? `${baseKey}_loading` : baseKey,
  };
  return (
    <Select placeholder="声音模型" showSearch optionFilterProp="children" {..._props}>
      {models.map((model) => (
        <Select.Option key={model.id} value={model.id}>
          {model.name}
        </Select.Option>
      ))}
    </Select>
  );
}
