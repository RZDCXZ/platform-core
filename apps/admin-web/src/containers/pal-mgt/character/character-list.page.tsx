import { ListCharactersRequest } from '@haivivi/pal-sdk-ts';
import { Button, message } from 'antd';
import { useNavigate } from 'react-router-dom';

import { AdTable } from 'src/components/antd/ad-table';
import { SearchForm } from 'src/components/antd/search-form';
import ChangeDisplayOrderModal from 'src/components/change-display-order-modal';
import { useCharactersList } from 'src/features/character';
import { useDeviceSeriesList } from 'src/features/device-series';
import { useSearch } from 'src/hook/search';
import { useApi } from 'src/lib/react-api';
import { useSlice } from 'src/lib/react-slice';
import { ApiError, pal } from 'src/services';

import { getCharacterColumns } from './character.column';
import { characterSearchItems } from './character.search';

export type CharacterListSearchValues = {
  tags?: string[];
} & ListCharactersRequest;
type SearchFormProps = {
  onSearch: (values: CharacterListSearchValues) => void;
  initialValues?: CharacterListSearchValues;
};

const defaultQuery: ListCharactersRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListCharactersRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (values: CharacterListSearchValues): ListCharactersRequest => {
  return { ...defaultQuery, ...values };
};

interface State {
  // 修改displayOrder的记录
  changeDisplayOrderRecord?: string;
}

const reducers = {
  setChangeDisplayOrderRecord: (state: State, record: string) => {
    state.changeDisplayOrderRecord = record;
  },
};

const CharacterListPage: React.FC = () => {
  const initState: State = {
    changeDisplayOrderRecord: undefined,
  };
  const navigate = useNavigate();
  const [search, setSearch] = useSearch<CharacterListSearchValues>({
    _sort: ListCharactersRequest.Sort.CREATE_AT_DESC,
  });
  const [listCharactersState, listCharacters] = useCharactersList(toQuery(search));
  const [{ result: series = [] }] = useDeviceSeriesList({ _limit: 1000 });
  const { _limit: limit = 10, _offset: offset = 0 } = listCharactersState.request || {};
  const handleSearch: SearchFormProps['onSearch'] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listCharacters(listCharactersState.request);

  const [, updateCharacter] = useApi(pal.updateCharacter, {
    onSuccess: () => {
      message.success('排序修改成功');
      handleRefresh();
      dispatch.setChangeDisplayOrderRecord(undefined);
    },
    onFailure: (err: ApiError) => {
      console.error(err);
      message.error('排序修改失败');
    },
  });

  const onClickDisplayOrder = (record: string) => {
    dispatch.setChangeDisplayOrderRecord(record);
  };
  const charactersColumns = getCharacterColumns({ search, onClickDisplayOrder, seriesArray: series });
  const [state, dispatch] = useSlice(reducers, initState);
  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={characterSearchItems}
        onSearch={handleSearch}
        loading={listCharactersState.loading}
      />
      <AdTable
        columns={charactersColumns}
        showColumnsFilter={false}
        extraTools={
          <Button
            loading={listCharactersState.loading}
            type="primary"
            onClick={() => {
              navigate('/pal/setting/characters/characters/new');
            }}
          >
            新建
          </Button>
        }
        title="角色管理"
        loading={listCharactersState.loading}
        scroll={{ x: 'max-content' }}
        dataSource={listCharactersState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        pagination={{
          total: listCharactersState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {state.changeDisplayOrderRecord && (
        <ChangeDisplayOrderModal
          onClose={() => {
            dispatch.setChangeDisplayOrderRecord(undefined);
          }}
          onOk={(order) => {
            updateCharacter({
              characterId: state.changeDisplayOrderRecord,
              body: {
                displayOrder: order,
              },
            });
          }}
        />
      )}
    </>
  );
};

export default CharacterListPage;
