import { AchievementType, ListAchievementTypeRequest } from "@haivivi/pal-sdk-ts";
import { Button, message, Space } from "antd";

import { AdColumnsType, AdTable } from "src/components/antd/ad-table";
import ChangeDisplayOrderModal from "src/components/change-display-order-modal";
import { useAchievementTypeExtra } from "src/features/achievements";
import { useSearch } from "src/hook/search";
import { useApi } from "src/lib/react-api";
import { useSlice } from "src/lib/react-slice";
import { AchievementTypeWithExtra, ApiError, pal } from "src/services";

import AchievementTypeDrawer from "./achievement-type.drawer";

interface State {
  // 修改displayOrder的记录
  changeDisplayOrderRecord?: string;

  isShowDrawer: boolean;

  achievementType?: AchievementType;
}
const reducers = {
  setChangeDisplayOrderRecord: (state: State, record: string) => {
    state.changeDisplayOrderRecord = record;
  },

  addAchievementType: (state: State) => {
    state.isShowDrawer = true;
  },

  closeDrawer: (state: State) => {
    state.achievementType = undefined;
    state.isShowDrawer = false;
  },

  editAchievementType: (state: State, achievementType: AchievementType) => {
    state.isShowDrawer = true;
    state.achievementType = achievementType;
  },
};

const defaultQuery: ListAchievementTypeRequest = {
  _limit: 10000,
  _offset: 0,
  _sort: ListAchievementTypeRequest.Sort.UPDATE_AT_DESC,
};

const toQuery = (values): ListAchievementTypeRequest => {
  return {
    ...defaultQuery,
    ...values,
  };
};

const AchievementTypeListPage = () => {
  const initState: State = {
    changeDisplayOrderRecord: undefined,
    achievementType: undefined,
    isShowDrawer: false,
  };

  const [search, setSearch] = useSearch<ListAchievementTypeRequest>(defaultQuery);

  const [listState, listAchievementsClass] = useAchievementTypeExtra(toQuery(search));

  const [state, dispatch] = useSlice(reducers, initState);

  const handleSearch: (value: ListAchievementTypeRequest) => void = (values) => {
    setSearch({
      ...search,
      ...values,
      _limit: 10000,
      _offset: 0,
    });
  };

  const handleRefresh = () => {
    listAchievementsClass(listState.request);
  };

  const [, updateAchievementType] = useApi(pal.updateAchievementType, {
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

  const columns: AdColumnsType<AchievementTypeWithExtra> = [
    {
      title: "成就分类",
      dataIndex: "name",
      render: (val, record) => (
        <Button
          type="link"
          style={{ padding: 0 }}
          onClick={() => {
            dispatch.editAchievementType(record);
          }}
        >
          {val}
        </Button>
      ),
    },
    {
      title: "成就分类 ID",
      dataIndex: "id",
    },
    {
      title: "成就数量",
      dataIndex: "achievementCount",
    },
    {
      title: "排序",
      dataIndex: "displayOrder",
      render: (val, record) => (
        <Button
          type="link"
          style={{ padding: 0 }}
          onClick={() => {
            dispatch.setChangeDisplayOrderRecord(record.id);
          }}
        >
          {val}
        </Button>
      ),
      sorter: true,
      defaultSortOrder: search?._sort?.includes("displayOrder")
        ? search._sort === "-displayOrder"
          ? "descend"
          : "ascend"
        : null,
    },
  ];

  return (
    <>
      <AdTable
        extraTools={
          <Space>
            <Button
              type="primary"
              onClick={() => {
                dispatch.addAchievementType();
              }}
            >
              新增分类
            </Button>
          </Space>
        }
        title="成就分类"
        columns={columns}
        dataSource={listState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        loading={listState.loading}
        pagination={false}
        showColumnsFilter={false}
      />

      {state.changeDisplayOrderRecord && (
        <ChangeDisplayOrderModal
          onClose={() => {
            dispatch.setChangeDisplayOrderRecord(undefined);
          }}
          onOk={(order) => {
            updateAchievementType({
              achievementTypeId: state.changeDisplayOrderRecord,
              body: {
                displayOrder: order,
              },
            });
          }}
        />
      )}

      {state.isShowDrawer && (
        <AchievementTypeDrawer
          onRefresh={handleRefresh}
          handleClose={() => {
            dispatch.closeDrawer();
          }}
          achievementType={state.achievementType}
        />
      )}
    </>
  );
};

export default AchievementTypeListPage;
