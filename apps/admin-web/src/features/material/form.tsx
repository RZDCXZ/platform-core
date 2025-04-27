import { Select, SelectProps, Tag } from 'antd';

import {
  materialColorUiList,
  materialTextureUiList,
  materialTypeUiList,
  toMaterialColorColor,
  toMaterialColorText,
} from './crud';

/**
 * 物料分类选择
 * @param props SelectProps
 * @returns
 */
export function MaterialTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="物料分类" {...props}>
      {materialTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 物料材质选择
 * @param props SelectProps
 * @returns
 */
export function MaterialTextureSelect(props: SelectProps) {
  return (
    <Select placeholder="物料材质" {...props}>
      {materialTextureUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 物料颜色选择
 * @param props SelectProps
 * @returns
 */
export function MaterialColorSelect(props: SelectProps) {
  const optionRender = (option) => {
    const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
      event.preventDefault();
      event.stopPropagation();
    };
    return (
      <Tag color={toMaterialColorColor(option.value)} onMouseDown={onPreventMouseDown} style={{ marginRight: 3 }}>
        {toMaterialColorText(option.value)}
      </Tag>
    );
  };

  return (
    <Select placeholder="物料颜色" showSearch optionFilterProp="children" optionRender={optionRender} {...props}>
      {materialColorUiList.map((item) => (
        <Select.Option key={item.value} value={item.value} item={item}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}
