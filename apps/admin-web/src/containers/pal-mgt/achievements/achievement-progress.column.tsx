import { AchievementProgress, ListAchievementProgressRequest, ProgressStatus } from "@haivivi/pal-sdk-ts";
import { Spin } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { UserProvider } from "src/features/pal-user";
import { ymdhms } from "src/lib/lang/time";

export interface AchievementProgressColumnProps extends AchievementProgress {
  vdName: string;
  achieveName: string; // 成就名
  achieveType: string; // 成就类别
  achieveProgress: string; // 成就进度
}

export const progressStatusUiList = [
  { value: ProgressStatus.UNFINISHED, text: "未完成" },
  { value: ProgressStatus.FINISHED, text: "完成" },
];
export const toProgressStatusText = (status: string) =>
  progressStatusUiList.find((item) => item.value === status)?.text;

export const achievementProgressColumns = ({
  search,
}: {
  search: {
    achieveName?: string;
    achieveType?: string;
    nickName?: string;
    uid?: string;
    createAt?: any;
    updateAt?: any;
  } & ListAchievementProgressRequest;
}): AdColumnsType<any> => [
  {
    title: "成就进度 ID",
    dataIndex: "id",
  },
  {
    title: "用户昵称",
    dataIndex: "uid",
    key: "uid",
    render: (uid) => (
      <UserProvider id={uid}>
        {({ result, loading }) => (
          <Spin spinning={loading}>
            {result?.nickname ? <Link to={`/pal/users/${result.id}/info`}>{result?.nickname}</Link> : <>--</>}
          </Spin>
        )}
      </UserProvider>
    ),
  },
  {
    title: "虚拟设备名",
    dataIndex: "vdName",
    key: "vdName",
    render: (value, record: AchievementProgressColumnProps) =>
      value ? <Link to={`/pal/virtual-devices/${record.virtualDevice?.id}`}>{value}</Link> : "--",
  },
  {
    title: "成就名",
    dataIndex: "achieveName",
    key: "achieveName",
  },
  {
    title: "成就类别",
    dataIndex: "achieveType",
    key: "achieveType",
  },
  {
    title: "成就进度",
    dataIndex: "status",
    key: "status",
    render: (value, record: AchievementProgressColumnProps) =>
      !!record.achieveProgress ? record.achieveProgress + "%" : "--",
    filters: progressStatusUiList,
  },
  {
    title: "开始时间",
    dataIndex: "createAt",
    key: "createAt",
    sorter: true,
    defaultSortOrder: search?._sort?.includes("createAt") ? (search._sort === "createAt" ? "ascend" : "descend") : null,
    compute: ymdhms,
  },
  {
    title: "最近更新时间",
    dataIndex: "updateAt",
    key: "updateAt",
    sorter: true,
    defaultSortOrder: search?._sort?.includes("updateAt") ? (search._sort === "updateAt" ? "ascend" : "descend") : null,
    compute: ymdhms,
  },
];

export const achievementProgressExportColumns: AdColumnsType<any> = [
  {
    title: "用户昵称",
    dataIndex: "nickName",
    key: "nickName",
  },
  {
    title: "虚拟设备名",
    dataIndex: "vdName",
    key: "vdName",
    compute: (value) => value || "--",
  },
  {
    title: "成就名",
    dataIndex: "achieveName",
    key: "achieveName",
  },
  {
    title: "成就类别",
    dataIndex: "achieveType",
    key: "achieveType",
  },
  {
    title: "成就进度",
    dataIndex: "achieveProgress",
    key: "achieveProgress",
    compute: (value, record: AchievementProgressColumnProps) => (!!value ? value + "%" : "--"),
  },
  {
    title: "开始时间",
    dataIndex: "createAt",
    key: "createAt",
    sorter: true,
    compute: ymdhms,
  },
  {
    title: "最近更新时间",
    dataIndex: "updateAt",
    key: "updateAt",
    sorter: true,
    compute: ymdhms,
  },
];
