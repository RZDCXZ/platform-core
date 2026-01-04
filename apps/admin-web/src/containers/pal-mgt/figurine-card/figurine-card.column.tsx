import { FigurineCard, ListFigurineRequest } from "@haivivi/pal-sdk-ts";
import { Spin } from "antd";
import { Link } from "react-router-dom";

import { AdColumnsType } from "src/components/antd/ad-table";
import { MediaAssetsDisplay } from "src/components/uploader";
import { UserProvider } from "src/features/pal-user";
import { getPhoneNumber } from "src/features/phone";
import { ymdhms } from "src/lib/lang/time";

export const getFigurineCardColumns = ({
  search,
}: {
  search: {
    createAt?: any;
    id?: string;
  } & ListFigurineRequest;
}): AdColumnsType<FigurineCard> => [
  {
    title: "F卡 ID",
    dataIndex: "id",
    render: (value) => <Link to={`/pal/gtm/figurine-cards/${value}/info`}>{value.slice(-6)}</Link>,
  },
  {
    title: "code",
    dataIndex: "code",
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
    title: "UFT ID",
    dataIndex: "uftId",
    render: (value) =>
      value ? <Link to={`/pal/toys/user-figurine-tokens/${value}/info`}>{value.slice(-6)}</Link> : "--",
  },
  {
    title: "兑换用户",
    dataIndex: "useBy",
    render: (useBy) => (
      <UserProvider id={useBy}>
        {({ result, loading }) => (
          <Spin spinning={loading}>
            {result ? (
              <Link to={`/pal/users/${result.id}/info`}>
                {getPhoneNumber({
                  dialingPrefix: result?.dialingPrefix,
                  phone: result?.phone,
                  defaultValue: "",
                }) ||
                  result?.email ||
                  result?.username ||
                  result?.id?.slice(-6)}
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
    title: "兑换时间",
    dataIndex: "useAt",
    compute: (value) => ymdhms(value),
    width: 240,
    sorter: true,
    defaultSortOrder: search._sort?.includes("useAt")
      ? (search._sort as String) === "useAt"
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
