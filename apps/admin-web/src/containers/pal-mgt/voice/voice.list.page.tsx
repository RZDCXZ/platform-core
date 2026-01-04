import { ListVoicesRequest } from "@haivivi/pal-sdk-ts";
import { Button, message } from "antd";
import { useNavigate } from "react-router-dom";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import ChangeDisplayOrderModal from "src/components/change-display-order-modal";
import { useVoiceList } from "src/features/voice";
import { useSearch } from "src/hook/search";
import { useApi } from "src/lib/react-api";
import { useSlice } from "src/lib/react-slice";
import { ApiError, pal } from "src/services";

import { getVoiceColumns } from "./voice.column";
import { voiceSearchItems } from "./voicel.search";

export type VoicesSearchValues = {} & ListVoicesRequest;

type SearchFormProps = {
  onSearch: (values: VoicesSearchValues) => void;
  initialValues?: VoicesSearchValues;
};
const defaultQuery: VoicesSearchValues = { _limit: 10, _offset: 0, _sort: ListVoicesRequest.Sort.UPDATE_AT_DESC };
const toQuery = (values: VoicesSearchValues): ListVoicesRequest => {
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

const VoiceListPage: React.FC = () => {
  const initState: State = {
    changeDisplayOrderRecord: undefined,
  };

  const navigate = useNavigate();

  const [search, setSearch] = useSearch<VoicesSearchValues>();

  const [listVoicesState, listVoices] = useVoiceList(toQuery(search));
  const [state, dispatch] = useSlice(reducers, initState);
  const { _limit: limit = 10, _offset: offset = 0 } = listVoicesState.request || {};

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
    });
  };
  const handleRefresh = () => listVoices(listVoicesState.request);
  const onClickDisplayOrder = (record: string) => {
    dispatch.setChangeDisplayOrderRecord(record);
  };

  const [, updateVoice] = useApi(pal.updateVoice, {
    onSuccess: () => {
      message.success("排序修改成功");
      handleRefresh();
      dispatch.setChangeDisplayOrderRecord(undefined);
    },
    onFailure: (err: ApiError) => {
      console.error(err);
      message.error("排序修改失败");
    },
  });

  const VoiceColumns = getVoiceColumns({
    search,
    onClickDisplayOrder,
  });

  return (
    <>
      <SearchForm
        searchItems={voiceSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listVoicesState.loading}
      />
      <AdTable
        loading={listVoicesState.loading}
        title="声音资源管理"
        columns={VoiceColumns}
        dataSource={listVoicesState.result}
        scroll={{ x: "max-content" }}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        extraTools={
          <Button
            loading={listVoicesState.loading}
            type="primary"
            onClick={() => {
              navigate("/pal/setting/characters/voices/new");
            }}
          >
            新建
          </Button>
        }
        pagination={{
          total: listVoicesState.total,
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
            updateVoice({
              voiceId: state.changeDisplayOrderRecord,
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

export default VoiceListPage;
