import { DeviceGiftCard } from '@haivivi/pal-sdk-ts';
import { Empty, Select, SelectProps, Spin } from 'antd';
import { debounce } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';

import { useApi } from 'src/lib/react-api';
import { pal } from 'src/services';

interface DebounceSelectProps extends Omit<SelectProps, 'onSelect'> {
  debounceTimeout?: number;
  onSelect?: (value: string, option: DeviceGiftCard) => void;
}

type DeviceGiftCardOption = {
  label: string;
  value: string;
  data: DeviceGiftCard;
};

export function AsyncDeviceGiftCardSelect({ debounceTimeout = 800, onSelect, ...props }: DebounceSelectProps) {
  const [, listDeviceGiftCards] = useApi(pal.listDeviceGiftCards);
  const [, getDeviceGiftCard] = useApi(pal.getDeviceGiftCard);
  const [fetching, setFetching] = useState(false);

  const [options, setOptions] = useState<DeviceGiftCardOption[]>([]);
  const fetchRef = useRef(0);

  const getOptions = (values: DeviceGiftCard[]): DeviceGiftCardOption[] =>
    values.map((item) => ({
      label: item.code,
      value: item.code,
      data: item, // 礼品卡的数据信息，可将选择的礼品卡数据传递给父组件
    }));

  const fetchDeviceGiftCardList = async (input: string) => {
    if (input) {
      return listDeviceGiftCards({ code: input }).then((res) => res || []);
    }
    return [];
  };

  const debounceFetcher = useMemo(() => {
    const loadOptions = (value: string) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);
      fetchDeviceGiftCardList(value).then((newOptions) => {
        if (fetchId !== fetchRef.current) {
          return;
        }

        setOptions(getOptions(newOptions));
        setFetching(false);
      });
    };

    return debounce(loadOptions, debounceTimeout);
  }, [debounceTimeout]);

  useEffect(() => {
    const { value } = props;
    if (value) {
      getDeviceGiftCard({ deviceGiftCardId: value.toString() }).then((res) => setOptions([getOptions([res])[0]]));
    }
  }, []);

  const handleSelect = (value: string, option: DeviceGiftCardOption) => {
    if (onSelect) {
      onSelect(value, option.data);
    }
  };

  return (
    <Select
      showSearch
      filterOption={false}
      onSearch={debounceFetcher}
      onSelect={handleSelect}
      notFoundContent={
        fetching ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该礼品卡" />
      }
      {...props}
      options={options}
    />
  );
}

/**
 * 标签选择器
 * @param props SelectProps
 * @returns
 */
export function DgcTagsSelect(props: SelectProps) {
  return <Select placeholder="标签" showSearch {...props} options={[]} mode="tags" />;
}
