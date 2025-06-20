import { Cascader, Select, SelectProps } from 'antd';
import { isArray } from 'lodash';

import { useApi } from 'src/lib/react-api';
import { auth } from 'src/services';

// eslint-disable-next-line import/order
import { useScopesList } from '../scope';
// eslint-disable-next-line import/order
import { cascadeList, fromCascaderValue, NamespaceSelectProps, toCascaderValue, useNamespaceList } from './crud';

export function NamespaceSelect(props: SelectProps) {
  const [state, listNamespaces] = useApi(auth.listNamespaces);
  const handleSearch = () => listNamespaces({});

  return (
    <Select allowClear placeholder="请选择所属分组" {...props} onDropdownVisibleChange={handleSearch}>
      {!!state.result &&
        state.result.map((item) => (
          <Select.Option key={item.id} value={item.name}>
            {item.name}
          </Select.Option>
        ))}
    </Select>
  );
}

export function NamespaceCascaderSelect(props: NamespaceSelectProps) {
  const { parentScope, ...rest } = props;
  const [{ result: namespaces = [] }] = useNamespaceList({ parent_scope: parentScope });
  const [{ result: scopes = [] }] = useScopesList({ _limit: 1000 });
  const ns = [
    ...namespaces,
    ...scopes?.filter((scope) => scope.ns === (isArray(parentScope) ? parentScope[0] : parentScope)),
  ];
  const treeData = cascadeList(ns);

  return (
    // @ts-ignore
    <Cascader
      placeholder="所属部门"
      changeOnSelect
      expandTrigger="hover"
      {...rest}
      options={treeData}
      onChange={(value) => props.onChange?.(fromCascaderValue(value, props.multiple))}
      value={toCascaderValue(props.value, props.multiple)}
      defaultValue={toCascaderValue(props.defaultValue, props.multiple)}
      fieldNames={{ label: 'title', value: 'value', children: 'children' }}
    />
  );
}
