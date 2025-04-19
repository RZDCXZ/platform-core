import { MarkdownContent } from '@haivivi/pms-sdk-ts';
import { Empty, Select, SelectProps, Spin } from 'antd';
import { debounce, isArray } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';

import { useApi } from 'src/lib/react-api';
import { pms } from 'src/services';

interface DebounceSelectProps extends SelectProps {
  debounceTimeout?: number;
  searchFiled?: 'id' | 'name';
  labelField?: 'id' | 'name';
  valueField?: 'id';
}

export function AsyncDocumentSelect({ debounceTimeout = 800, ...props }: DebounceSelectProps) {
  const { labelField = 'name', valueField = 'id', searchFiled = 'id' } = props;
  const [, ListDocument] = useApi(pms.listMarkdownContents);
  const [, getDocument] = useApi(pms.getMarkdownContent);

  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const fetchRef = useRef(0);

  const getOptions = (values: MarkdownContent[]) => {
    if (values && values.length) {
      return values.map((item) => ({
        label: item[labelField],
        value: item[valueField],
      }));
    }
    return [];
  };

  const fetchDocList = async (input: string) => {
    if (input) {
      if (searchFiled === 'id') {
        return ListDocument({ id: isArray(input) ? input : [input] }).then((res) => getOptions(res));
      }
      if (searchFiled === 'name') {
        return ListDocument({ name_like: input }).then((res) => getOptions(res));
      }
    }
  };

  const debounceFetcher = useMemo(() => {
    const loadOptions = (value: string) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);

      fetchDocList(value).then((newOptions) => {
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
      getDocument({ markdownContentId: value.toString() }).then((res) => setOptions(getOptions([res])));
    }
  }, []);

  return (
    <Select
      showSearch
      filterOption={false}
      onSearch={debounceFetcher}
      notFoundContent={
        fetching ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该文档" />
      }
      {...props}
      options={options}
    />
  );
}
