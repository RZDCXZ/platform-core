import { ListAchievementProgressRequest } from "@haivivi/pal-sdk-ts";
import dayjs from "dayjs";

import { AdTable } from "src/components/antd/ad-table";
import { SearchForm } from "src/components/antd/search-form";
import { ExportModal } from "src/components/xlsx-export-modal";
import { useAchievementProgressList } from "src/features/achievements";
import { useSearch } from "src/hook/search";
import { useSlice } from "src/lib/react-slice";
import { listExpanAchievementProgress } from "src/services";

import { achievementProgressColumns, achievementProgressExportColumns } from "./achievement-progress.column";
import { AchievementProgressSearchItems } from "./achievement.search";

type SearchValues = {
  achieveName?: string;
  achieveType?: string;
  nickName?: string;
  uid?: string;
  createAt?: any;
  updateAt?: any;
} & ListAchievementProgressRequest;
type SearchFormProps = {
  onSearch: (values: SearchValues) => void;
  initialValues?: SearchValues;
};

type State = {
  exportVisible: boolean;
};

const initState: State = {
  exportVisible: false,
};

const reducers = {
  openExport(state: State) {
    state.exportVisible = true;
  },
  closeExport(state: State) {
    state.exportVisible = false;
  },
};

// 查询条件的默认值
const defaultQuery: ListAchievementProgressRequest = {
  _limit: 10,
  _offset: 0,
  _sort: ListAchievementProgressRequest.Sort.CREATE_AT_DESC,
};
// 处理一些特殊参数，比如时间格式
const toQuery = (props: SearchValues): ListAchievementProgressRequest => {
  return { ...defaultQuery, ...props };
};

// 页面主体
const AchievementProgressListPage: React.FC = () => {
  const [search, setSearch] = useSearch<SearchValues>({ _sort: ListAchievementProgressRequest.Sort.CREATE_AT_DESC });
  // 获取成就进度列表的方法
  const [listAchievementProgressesState, listAchievementProgresses] = useAchievementProgressList(toQuery(search));

  const { _limit: limit = 10, _offset: offset = 0 } = listAchievementProgressesState.request || {};

  const handleSearch: SearchFormProps["onSearch"] = (values) => {
    const { achieveName, achieveType } = values;
    setSearch({
      ...search, // 上一次留存的查询条件
      _offset: 0, // 重置页码
      ...values, // 本次输入的查询条件，取消的条件用 undefined 覆盖上一次的查询条件
      achievementTypeId: achieveType, // 显示的和要查询的字段不一致，需要转换一下
      achievementId: achieveName, // 显示的和要查询的字段不一致，需要转换一下
    });
  };
  const handleRefresh = () => listAchievementProgresses(listAchievementProgressesState.request);

  const [{ exportVisible }, dispatch] = useSlice(reducers, initState);
  const columns = achievementProgressColumns({ search });

  return (
    <>
      <SearchForm
        initialValues={search}
        searchItems={AchievementProgressSearchItems}
        onSearch={handleSearch}
        loading={listAchievementProgressesState.loading}
      />
      <AdTable
        columns={columns}
        title="成就进度列表"
        loading={listAchievementProgressesState.loading}
        scroll={{ x: "max-content" }}
        dataSource={listAchievementProgressesState.result}
        onChange={handleSearch}
        onRefresh={handleRefresh}
        onExport={dispatch.openExport}
        pagination={{
          total: listAchievementProgressesState.total,
          current: offset / limit + 1,
          pageSize: limit,
        }}
      />
      {exportVisible && (
        <ExportModal
          api={listExpanAchievementProgress}
          args={listAchievementProgressesState.request}
          columns={achievementProgressExportColumns}
          filename={`BubblePal成就进度列表-${dayjs().format("YYYY-MM-DD")}.xlsx`}
          onClose={dispatch.closeExport}
          title="成就进度列表导出"
          total={listAchievementProgressesState.total}
        />
      )}
    </>
  );
};

export default AchievementProgressListPage;
