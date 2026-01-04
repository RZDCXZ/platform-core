import { ListUserFigurineTokensRequest, UserFigurineToken } from "@haivivi/pal-sdk-ts";
import { Spin } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { MediaAssetsDisplay } from "src/components/uploader";
import { UserProvider } from "src/features/pal-user";
import { ymdhms } from "src/lib/lang/time";

export const getUserFigurineTokenColumns = ({
  search,
}: {
  search: {
    createAt?: any;
    startTransferAt?: any;
    id?: string;
    isTradable?: boolean;
    isInProtectionPeriod?: boolean;
  } & ListUserFigurineTokensRequest;
}): AdColumnsType<UserFigurineToken> => [
  {
    title: "UFT ID",
    dataIndex: "id",
    render: (value) => <Link to={`/pal/toys/user-figurine-tokens/${value}/info`}>{value.slice(-6)}</Link>,
  },
  {
    title: "潮玩昵称",
    dataIndex: "nickname",
  },
  {
    title: "UFT 状态",
    dataIndex: "state",
  },
  {
    title: "小塑像 ID",
    dataIndex: ["figurine", "id"],
    render: (value, record) => {
      return value ? (
        <Link to={`/pal/setting/characters/figurines/${record?.figurine?.id}/info`}>{value.slice(-6)}</Link>
      ) : (
        <>--</>
      );
    },
  },
  {
    title: "小塑像形象",
    dataIndex: ["figurine", "figure"],
    render: (_, record) => <MediaAssetsDisplay assets={record?.figurine?.figure} showFirstOnly={true} />,
  },
  {
    title: "角色名称",
    dataIndex: ["figurine", "character", "name"],
    render: (value, record) => (
      <Link to={`/pal/setting/characters/characters/${record?.figurine?.character?.id}/info`}>{value}</Link>
    ),
  },
  {
    title: "角色头像",
    dataIndex: ["figurine", "character", "mediaAssets", "avatar"],
    render: (_, record) => (
      <MediaAssetsDisplay assets={record?.figurine?.character?.mediaAssets?.avatar} showFirstOnly={true} />
    ),
  },
  {
    title: "所属用户",
    dataIndex: "owner",
    render: (owner) => (
      <UserProvider id={owner}>
        {({ result, loading }) => (
          <Spin spinning={loading}>
            {result ? (
              <Link to={`/pal/users/${result.id}/info`}>
                {[result.nickname, result.phone, result.email, result.username, result.id?.slice(-6)].find(Boolean)}
              </Link>
            ) : (
              <>--</>
            )}
          </Spin>
        )}
      </UserProvider>
    ),
  },
  {
    title: "转移目标用户",
    dataIndex: "transferringTo",
    render: (transferringTo) => (
      <UserProvider id={transferringTo}>
        {({ result, loading }) => (
          <Spin spinning={loading}>
            {result ? (
              <Link to={`/pal/users/${result.id}/info`}>
                {[result.nickname, result.phone, result.email, result.username, result.id?.slice(-6)].find(Boolean)}
              </Link>
            ) : (
              <>--</>
            )}
          </Spin>
        )}
      </UserProvider>
    ),
  },
  {
    title: "获得时间",
    dataIndex: "obtainAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("obtainAt")
      ? (search._sort as String) === "obtainAt"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "此后可转移",
    dataIndex: "transferUnlockAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("transferUnlockAt")
      ? (search._sort as String) === "transferUnlockAt"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "开始转移时间",
    dataIndex: "startTransferAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("startTransferAt")
      ? (search._sort as String) === "startTransferAt"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "此后可取消转移",
    dataIndex: "withdrawableAfter",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("withdrawableAfter")
      ? (search._sort as String) === "withdrawableAfter"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "创建时间",
    dataIndex: "createAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("createAt")
      ? (search._sort as String) === "createAt"
        ? "ascend"
        : "descend"
      : null,
  },
  {
    title: "更新时间",
    dataIndex: "updateAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("updateAt") ? (search._sort === "updateAt" ? "ascend" : "descend") : null,
  },
];
