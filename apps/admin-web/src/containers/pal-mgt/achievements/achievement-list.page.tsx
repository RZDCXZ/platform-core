import { ListAchievementsRequest } from "@haivivi/pal-sdk-ts";
import React from "react";
import { useNavigate } from "react-router-dom";

import { SearchForm } from "src/components/antd/search-form";
import { useAchievementList } from "src/features/achievements";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";

import AchievementTypeDrawer from "./achievement-type.drawer";
import { AchievementSearchItems } from "./achievement.search";
import AchievementTable from "./achievement.table";

type SearchFormProps = {
  onSearch: (value: ListAchievementsRequest) => void;
  initialValues?: ListAchievementsRequest;
};

interface State {
  isShowClassifyDrawer: boolean;
}

const reducers = {
  setShowClassifyDrawer(state: State, isShowClassifyDrawer: boolean) {
    state.isShowClassifyDrawer = isShowClassifyDrawer;
  },
};

const defaultQuery: ListAchievementsRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListAchievementsRequest.Sort.CREATE_AT_DESC,
};
const toQuery = (values): ListAchievementsRequest => {
  return {
    ...defaultQuery,
    ...values,
  };
};

const AchievementPage: React.FC = () => {
  const initState: State = {
    isShowClassifyDrawer: false,
  };
  const navigate = useNavigate();
  const [state, dispatch] = useSlice(reducers, initState);
  const [search, setSearch] = useSearch<ListAchievementsRequest>();
  const [listAchievementState, listAchievements] = useAchievementList(toQuery(search));
  const { _limit: limit = 0, _offset: offset = 0 } = listAchievementState.request || {};
  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    setSearch({
      ...search,
      _offset: 0,
      ...values,
    });
  };
  const handleRefresh = () => {
    listAchievements(listAchievementState.request);
  };
  const handleAdd = () => {
    navigate("new");
  };
  const handleAddClassify = () => {
    dispatch.setShowClassifyDrawer(true);
  };
  const handleClassifyDrawerClose = () => {
    dispatch.setShowClassifyDrawer(false);
  };

  return (
    <>
      <SearchForm
        searchItems={AchievementSearchItems}
        initialValues={search}
        onSearch={handleSearch}
        loading={listAchievementState.loading}
      />
      <AchievementTable
        loading={listAchievementState.loading}
        total={listAchievementState.total}
        offset={offset}
        limit={limit}
        dataSource={listAchievementState.result}
        onRefresh={handleRefresh}
        onChange={handleSearch}
        add={handleAdd}
        addClassify={handleAddClassify}
        search={search}
      />
      {state.isShowClassifyDrawer && <AchievementTypeDrawer handleClose={handleClassifyDrawerClose} />}
    </>
  );
};

export default AchievementPage;
