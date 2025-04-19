import { Character, CharacterType } from '@haivivi/pal-sdk-ts';
import { Empty, Select, Spin, Tag } from 'antd';
import type { SelectProps } from 'antd';
import { isMongoId } from 'class-validator';
import { debounce } from 'lodash';
import { useEffect, useId, useMemo, useRef, useState } from 'react';

import { useApi } from 'src/lib/react-api';
import { pal } from 'src/services';

import { characterTypeUiList, useCharactersList, useListPresetPrompts, useTagsList } from './crud';

/**
 * 角色类型选择
 * @param props SelectProps
 * @returns
 */
export function CharacterTypeSelect(props: SelectProps) {
  return (
    <Select placeholder="角色类型" {...props}>
      {characterTypeUiList.map((item) => (
        <Select.Option key={item.value} value={item.value}>
          {item.text}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 角色标签选择
 * @param props SelectProps
 * @returns
 */
export function CharacterTagSelect(props: SelectProps) {
  const [{ loading, result: tags = [], fetched }] = useTagsList({ _limit: 1000 });
  const tagRender = ({ label, value, closable, onClose }) => {
    const onPreventMouseDown = (event: React.MouseEvent<HTMLSpanElement>) => {
      event.preventDefault();
      event.stopPropagation();
    };
    const tag = tags.find((item) => item.id === value);
    return (
      <Tag
        color={tag?.color}
        onMouseDown={onPreventMouseDown}
        closable={closable}
        onClose={onClose}
        style={{ marginRight: 3 }}
      >
        {label}
      </Tag>
    );
  };

  const baseKey = useId();
  const _props = {
    ...props,
    ...{
      loading: !fetched || loading,
      disabled: !fetched,
      placeholder: !fetched ? '加载中...' : props.placeholder,
      defaultValue: !fetched ? [] : props.defaultValue,
      key: !fetched ? `${baseKey}_loading` : baseKey,
    },
  };

  return (
    <Select
      placeholder="角色标签"
      mode="multiple"
      showSearch
      optionFilterProp="children"
      tagRender={tagRender}
      popupMatchSelectWidth={false}
      {..._props}
    >
      {tags.map((item) => (
        <Select.Option key={item.id} value={item.id} item={item}>
          {item.name}
        </Select.Option>
      ))}
    </Select>
  );
}

export interface CharacterSelectProps extends SelectProps {
  type?: CharacterType;
}

/**
 * 按类型进行角色选择
 * @param props CharacterSelectProps
 * @returns
 */
export function CharacterSelect(props: CharacterSelectProps) {
  const [{ result: characters = [] }] = useCharactersList({
    _limit: 1000,
    ...(props.type && { type: props.type }),
  });
  return (
    <Select placeholder="请选择" showSearch optionFilterProp="children" {...props} allowClear>
      {characters.map((character) => (
        <Select.Option key={character.id} value={character.id} item={character}>
          {character.name}
        </Select.Option>
      ))}
    </Select>
  );
}

/**
 * 预设提示词选择
 * @param props SelectProps
 * @returns
 */
export function PresetPromptsSelect(props: SelectProps) {
  const [{ result: presetPrompts = [] }] = useListPresetPrompts({ _limit: 1000 });
  return (
    <Select
      mode="tags"
      placeholder="预设提示词"
      filterOption={(input, option) => ((option?.label ?? '') as string).includes(input)}
      {...props}
      options={presetPrompts.map((item) => ({ label: item.title, value: item.id }))}
    />
  );
}

interface DebounceSelectProps extends SelectProps {
  debounceTimeout?: number;
}

export function AsyncCharacterSelect({ debounceTimeout = 800, ...props }: DebounceSelectProps) {
  const [, listCharacters] = useApi(pal.listCharacters);
  const [, getCharacter] = useApi(pal.getCharacter);

  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const fetchRef = useRef(0);
  function validateInput(input: string) {
    if (isMongoId(input)) {
      return 'id';
    }
    return 'name_like';
  }
  const getOptions = (values: Character[]) => {
    return values.map((item) => ({
      label: item.name,
      value: item.id,
      data: item,
    }));
  };
  const fetchCharacterList = async (input) => {
    const ret = validateInput(input);
    if (ret) {
      return listCharacters({ [ret]: input }).then((res) => getOptions(res));
    }
  };

  const debounceFetcher = useMemo(() => {
    const loadOptions = (value: string) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);

      fetchCharacterList(value).then((newOptions) => {
        if (fetchId !== fetchRef.current) {
          return;
        }
        setOptions(newOptions);
        setFetching(false);
      });
    };
    return debounce(loadOptions, debounceTimeout);
  }, [debounceTimeout]);

  useEffect(() => {
    const { value } = props;
    if (value) {
      getCharacter({ characterId: value.toString() }).then((res) => setOptions([getOptions([res])[0]]));
    }
  }, []);

  return (
    <Select
      showSearch
      allowClear
      filterOption={false}
      onSearch={debounceFetcher}
      notFoundContent={
        fetching ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该角色" />
      }
      {...props}
      options={options}
      onClear={() => {
        setOptions([]);
      }}
    />
  );
}
