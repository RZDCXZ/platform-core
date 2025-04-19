import { ListDeviceLogsByTimelineRequest, Sort } from '@haivivi/pal-sdk-ts';
import { DatePicker, FormInstance, message } from 'antd';
import dayjs from 'dayjs';
import { isString } from 'lodash';
import { useEffect, useRef, useState } from 'react';

import { AdTable, AdTableOnChangeOpts } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import { AudioPlayerModal } from 'src/components/audio-player-modal';
import { DeviceLogModeration, useDeviceLogTimeLineList } from 'src/features/device-log';
import { useSearch } from 'src/hook/search';
import { hasKeysWithValues } from 'src/lib/lang/object';
import { useSlice } from 'src/lib/react-slice';

import { getDeviceLogColumns } from './device-log-timeline.column';
import { deviceLogSearchItems } from './device-log-timeline.search';

type SearchValues = {
  createAt?: any;
  types?: string[];
  _offset?: number;
  moderation?: DeviceLogModeration;
} & ListDeviceLogsByTimelineRequest;

type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};
const defaultQuery: SearchValues = {
  _limit: 10,
  _sort: Sort.CREATE_AT_DESC,
  _offset: 1,
};

const onFailure = (err: any) => {
  message.error(err.message);
};

const toQuery = (values: SearchValues): ListDeviceLogsByTimelineRequest => {
  const { createAt, types, moderation, ...rest } = values;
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
  // 这里 limit + 1 是为了确认还有没有下一页的数据
  rest._limit = defaultQuery._limit + 1;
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

const DeviceLogTimelineListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({
    _sort: Sort.CREATE_AT_DESC,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const [canGoNext, setCanGoNext] = useState(false);
  const [cachedCreateAt, setCachedCreateAt] = useState<Record<number, string>>(() => ({
    0: new Date().toISOString(),
  }));
  const [listDeviceLogsState, listDeviceLogs] = useDeviceLogTimeLineList(toQuery(search), onFailure);

  const [{ audioPlayerVisible, audio }, dispatch] = useSlice(reducers, initState);
  const searchFormRef = useRef<FormInstance>(null);

  useEffect(() => {
    if (listDeviceLogsState.result && !listDeviceLogsState.loading) {
      setCanGoNext(listDeviceLogsState.result.length > defaultQuery._limit);

      // 当有数据且长度大于1时，缓存倒数第二条数据的createAt
      if (listDeviceLogsState.result.length > 1) {
        const secondLastItem = listDeviceLogsState.result[listDeviceLogsState.result.length - 2];
        setCachedCreateAt((prev) => ({
          ...prev,
          [currentPage]: secondLastItem.createAt,
        }));
      }
    }
  }, [listDeviceLogsState.result, listDeviceLogsState.loading, currentPage]);

  const handleSearch: SearchFormProps['onSearch'] = (values: SearchValues) => {
    setCurrentPage(1);
    const { createAt_gt, createAt_lt, ...restSearch } = search;
    setCachedCreateAt(() => ({
      0: new Date().toISOString(),
    }));
    setSearch({
      ...restSearch,
      ...values,
      _offset: 1,
    });
  };

  const handleRefresh = () => {
    setCurrentPage(1);
    setCachedCreateAt(() => ({
      0: new Date().toISOString(),
    }));
    const { createAt_gt, createAt_lt, ...restSearch } = listDeviceLogsState.request;
    listDeviceLogs({
      ...restSearch,
    });
  };

  const handlePrevPage = () => {
    if (!(currentPage > 1)) {
      return;
    }
    const newSearch = { ...search };
    delete newSearch.createAt_lt;
    delete newSearch.createAt_gt;
    if (search._sort === Sort.CREATE_AT_DESC) {
      newSearch.createAt_lt = cachedCreateAt[currentPage - 2];
    } else {
      newSearch.createAt_gt = cachedCreateAt[currentPage - 2];
    }
    setCurrentPage((prev) => prev - 1);
    setSearch(newSearch);
  };

  const handleNextPage = () => {
    if (!canGoNext) {
      return;
    }
    if (!listDeviceLogsState.result || listDeviceLogsState.result.length <= 1) return;

    const newSearch = { ...search };
    delete newSearch.createAt_lt;
    delete newSearch.createAt_gt;

    const secondLastItem = listDeviceLogsState.result[listDeviceLogsState.result.length - 2];

    if (search._sort === Sort.CREATE_AT_DESC) {
      newSearch.createAt_lt = secondLastItem.createAt;
    } else {
      newSearch.createAt_gt = secondLastItem.createAt;
    }

    setSearch(newSearch);
    setCurrentPage((prev) => prev + 1);
  };

  const handleTableChange = (opt: AdTableOnChangeOpts) => {
    setCurrentPage(1);
    console.log('handleTableChange opt', opt);
    let newSort;
    if (opt._sort === '-createAt') {
      newSort = Sort.CREATE_AT_DESC;
    } else if (opt._sort === 'createAt') {
      newSort = Sort.CREATE_AT;
    } else {
      return;
    }
    setCachedCreateAt(() => ({
      0: newSort === Sort.CREATE_AT_DESC ? new Date().toISOString() : new Date(0).toISOString(),
    }));
    const { createAt_gt, createAt_lt, ...restSearch } = search;
    setSearch({
      ...restSearch,
      _sort: newSort,
      _offset: 1,
    });
  };

  const handleDateChange = (date: dayjs.Dayjs | null) => {
    if (!date) return;

    const newSearch = { ...search };
    delete newSearch.createAt_lt;
    delete newSearch.createAt_gt;

    if (search._sort === Sort.CREATE_AT_DESC) {
      newSearch.createAt_lt = date.toISOString();
    } else {
      newSearch.createAt_gt = date.toISOString();
    }

    setCurrentPage(1);
    setSearch(newSearch);
  };

  const getDisplayData = () => {
    if (!listDeviceLogsState.result) return [];
    // 这里是为了确定还有没有下一页，所以每页多请求一条数据
    if (listDeviceLogsState.result.length > defaultQuery._limit) {
      return listDeviceLogsState.result.slice(0, -1);
    }
    return listDeviceLogsState.result;
  };

  const deviceLogColumns = getDeviceLogColumns({
    onPlayAudio: (url) => dispatch.openAudioPlayer(url),
    search,
    handleSearch: (values) => {
      const newSearch = {
        ...search,
        ...values,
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
      <div id="customPager" style={{ width: '100%', display: 'flex', justifyContent: 'end', marginBottom: 24 }}>
        <div style={{ width: '350px', display: 'flex', justifyContent: 'center', gap: 24, alignItems: 'center' }}>
          <span
            style={{
              color: currentPage > 1 ? '#52dcff' : '#999',
              cursor: currentPage > 1 ? 'pointer' : 'not-allowed',
              fontWeight: 400,
            }}
            onClick={handlePrevPage}
          >
            上一页
          </span>

          <span>
            <DatePicker
              showTime
              value={listDeviceLogsState.result?.[0]?.createAt ? dayjs(listDeviceLogsState.result[0].createAt) : null}
              onChange={handleDateChange}
              style={{ width: 180 }}
            />
          </span>
          <span
            style={{
              color: canGoNext ? '#52dcff' : '#999',
              cursor: canGoNext ? 'pointer' : 'not-allowed',
              fontWeight: 400,
            }}
            onClick={handleNextPage}
          >
            下一页
          </span>
        </div>
      </div>
      <AdTable
        wrapperStyle={{ marginBottom: 24 }}
        loading={listDeviceLogsState.loading}
        title="时间线"
        showSubtitle={false}
        columns={deviceLogColumns}
        dataSource={getDisplayData()}
        onChange={handleTableChange}
        onRefresh={handleRefresh}
        pagination={false}
      />
      {audioPlayerVisible && <AudioPlayerModal url={audio} onClose={dispatch.closeAudioPlayer} />}
    </>
  );
};

export default DeviceLogTimelineListPage;
