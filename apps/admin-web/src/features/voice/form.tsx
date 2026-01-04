import { Select } from "antd";
import { SelectProps } from "antd/es/select";
import { useId } from "react";

import { useVoiceList } from "./crud";

/**
 * 声音资源选择
 * @param props SelectProps
 * @returns
 */
export const VoiceSelect: React.FC<SelectProps> = (props) => {
  const [{ loading, result: voices = [], fetched }] = useVoiceList({ _limit: 1000 });
  const baseKey = useId();
  const _props: SelectProps & { key?: string } = {
    showSearch: true,
    optionFilterProp: "children",
    ...props,
    popupMatchSelectWidth: false,
    loading: !fetched || loading,
    disabled: !fetched,
    placeholder: !fetched ? "加载中..." : props.placeholder || "声音资源",
    defaultValue: !fetched ? undefined : props.defaultValue,
    key: !fetched ? `${baseKey}_loading` : baseKey,
  };

  return (
    <Select {..._props}>
      {voices.map((voice) => (
        <Select.Option key={voice.id} value={voice.id}>
          {voice.name}
        </Select.Option>
      ))}
    </Select>
  );
};
