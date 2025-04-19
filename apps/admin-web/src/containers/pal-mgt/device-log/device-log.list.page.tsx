import { ListDeviceLogsRequest } from '@haivivi/pal-sdk-ts';
import { FormInstance } from 'antd';
import dayjs from 'dayjs';
import { isArray, isString } from 'lodash';
import { useRef } from 'react';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { AudioPlayerModal } from 'src/components/audio-player-modal';
import { DeviceLogModeration, useDeviceLogList } from 'src/features/device-log';
import { useSearch } from 'src/hook/search';
import { hasKeysWithValues } from 'src/lib/lang/object';
import { useSlice } from 'src/lib/react-slice';

import { getDeviceLogColumns } from './device-log.column';
import { deviceLogSearchItems } from './device-log.search';

type SearchValues = {
  createAt?: any;
  types?: string[];
  moderation?: DeviceLogModeration;
} & ListDeviceLogsRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = { _limit: 10, _offset: 0, _sort: ListDeviceLogsRequest.Sort.CREATE_AT_DESC };
const toQuery = (values: SearchValues): ListDeviceLogsRequest => {
  const { createAt, types, moderation, ...rest } = values;
  if (createAt && isArray(createAt) && createAt[0] && createAt[1]) {
    rest.createAt_gt = dayjs(createAt[0].toISOString()).startOf('minute').toISOString();
    rest.createAt_lt = dayjs(createAt[1].toISOString()).endOf('minute').toISOString();
  } else if (createAt === null) {
    rest.createAt_gt = undefined;
    rest.createAt_lt = undefined;
  }
  if (types) {
    rest.type = isString(types) ? [types] : types;
  } else {
    rest.type = undefined;
  }

  switch (moderation) {
    case DeviceLogModeration.NOT_EXIST:
      rest.moderation_exists = false;
      rest['moderation.flagged'] = undefined;
      break;

    case DeviceLogModeration.YES:
      rest['moderation.flagged'] = true;
      rest.moderation_exists = true;
      break;

    case DeviceLogModeration.NO:
      rest['moderation.flagged'] = false;
      rest.moderation_exists = true;
      break;

    default:
      rest.moderation_exists = undefined;
      rest['moderation.flagged'] = undefined;
      break;
  }

  return { ...defaultQuery, ...rest };
};

type State = {
  audioPlayerVisible: boolean;
  audio?: string;
};

const initState: State = {
  audioPlayerVisible: false,
};

const reducers = {
  openAudioPlayer(state: State, audio: string) {
    state.audioPlayerVisible = true;
    state.audio = audio;
  },
  closeAudioPlayer(state: State) {
    state.audioPlayerVisible = false;
    state.audio = undefined;
  },
};

const DeviceLogListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListDeviceLogsRequest.Sort.CREATE_AT_DESC });
  const [listDeviceLogsState, listDeviceLogs] = useDeviceLogList(toQuery(search));
  const { _limit: limit = 10, _offset: offset = 0 } = listDeviceLogsState.request || {};
  const [{ audioPlayerVisible, audio }, dispatch] = useSlice(reducers, initState);
  const searchFormRef = useRef<FormInstance>(null);

  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listDeviceLogs(listDeviceLogsState.request);

  const deviceLogColumns = getDeviceLogColumns({
    onPlayAudio: (url) => dispatch.openAudioPlayer(url),
    search,
    handleSearch: (values) => {
      const newSearch = {
        ...search, // 上一次留存的查询条件
        _offset: 0, // 重置页码
        ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
      };

      setSearch(newSearch);

      searchFormRef.current?.setFieldsValue(newSearch);
    },
  });

  return (
    <>
      <SearchForm
        searchItems={deviceLogSearchItems}
        initialValues={{
          ...search,
          types: search.types ? (isString(search.types) ? [search.types] : search.types) : [],
        }}
        onSearch={handleSearch}
        loading={listDeviceLogsState.loading}
        formRef={searchFormRef}
        searchDefaultExpand={hasKeysWithValues(search, [
          'source',
          'userIds',
          'virtualDeviceIds',
          'gearIds',
          'characterIds',
          'reportIds',
          'achievementIds',
          'achievementTypeIds',
          'achievementProgressIds',
        ])}
      />
      <AdTable
        loading={listDeviceLogsState.loading}
        title="全部日志"
        columns={deviceLogColumns}
        dataSource={listDeviceLogsState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listDeviceLogsState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {audioPlayerVisible && <AudioPlayerModal url={audio} onClose={dispatch.closeAudioPlayer} />}
    </>
  );
};

export default DeviceLogListPage;
