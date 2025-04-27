import { Gear } from '@haivivi/aiot-sdk-ts';
import { Empty, Select, SelectProps, Spin } from 'antd';
import { debounce } from 'lodash';
import { useEffect, useMemo, useRef, useState } from 'react';

import { PAL_PROJECT_KEY } from 'src/config';
import { useApi } from 'src/lib/react-api';
import { aiot } from 'src/services';

interface DebounceSelectProps extends SelectProps {
  projectKey?: string;
  debounceTimeout?: number;
  labelField?: 'id' | 'sn' | 'eid';
  valueField?: 'id' | 'sn' | 'eid';
}

export function AsyncGearSelect({ debounceTimeout = 800, ...props }: DebounceSelectProps) {
  const { projectKey = PAL_PROJECT_KEY, labelField = 'id', valueField = 'id' } = props;
  const [, getProjectGear] = useApi(aiot.getProjectGear);
  const [, getProjectGearBySn] = useApi(aiot.getProjectGearBySn);
  const [, getProjectGearByEid] = useApi(aiot.getProjectGearByEid);
  const [, getGear] = useApi(aiot.getProjectGear);

  const [fetching, setFetching] = useState(false);
  const [options, setOptions] = useState([]);
  const fetchRef = useRef(0);

  const getOptions = (values: Gear[]) => {
    if (values && values.length) {
      return values.map((item) => ({
        label: item[labelField],
        value: item[valueField],
      }));
    }
    return [];
  };

  const fetchGearList = async (input: string) => {
    if (input) {
      if (labelField === 'id') {
        return getProjectGear({ projectKeyOrId: projectKey, gearId: input }).then((res) =>
          getOptions(res ? [res] : [])
        );
      }
      if (labelField === 'eid') {
        return getProjectGearByEid({ projectKeyOrId: projectKey, body: { eid: input } }).then((res) =>
          getOptions(res ? [res] : [])
        );
      }
      if (labelField === 'sn') {
        return getProjectGearBySn({ projectKeyOrId: projectKey, body: { sn: input } }).then((res) =>
          getOptions(res ? [res] : [])
        );
      }
    }
  };

  const debounceFetcher = useMemo(() => {
    const loadOptions = (value: string) => {
      fetchRef.current += 1;
      const fetchId = fetchRef.current;
      setOptions([]);
      setFetching(true);

      fetchGearList(value).then((newOptions) => {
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
      getGear({ projectKeyOrId: projectKey, gearId: value.toString() }).then((res) => setOptions(getOptions([res])));
    }
  }, []);

  return (
    <Select
      showSearch
      filterOption={false}
      onSearch={debounceFetcher}
      notFoundContent={
        fetching ? <Spin size="small" /> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="找不到该设备" />
      }
      {...props}
      options={options}
    />
  );
}
