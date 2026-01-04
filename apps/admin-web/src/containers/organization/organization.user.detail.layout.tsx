import { UserOutlined } from "@ant-design/icons";
import { message, Spin } from "antd";
import { UIMatch, useMatches, useNavigate, useParams } from "react-router-dom";

import DetailLayout, { DeleteOperator, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useUser } from "src/features/admin-user";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";
import { auth } from "src/services";

type OrganizationUserDetailLayoutProps = {
  entities: Entry[];
};

const OrganizationUserDetailLayout: React.FC<OrganizationUserDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const nav = useNavigate();

  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  const [{ result: user, fetched, error }] = useUser(id);
  const ns_scope = user?.ns.split("/")[0];
  const handleDelete = (id) => {
    auth.deleteUser({ userId: id }).then(() => {
      message.success("删除成功");
      nav(`/organization?ns=${ns_scope}&ns_scope=${ns_scope}&scope=${ns_scope}`);
    });
  };

  const operators: OperatorProps[] = [
    {
      url: `/organization/user/edit/${id}`,
      label: "编辑",
    },
    {
      customOp: (
        <DeleteOperator
          func={() => {
            handleDelete(id);
          }}
        />
      ),
    },
  ];

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="用户" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        icon={<UserOutlined />}
        title={{ label: "昵称", content: user?.nickname ?? "--" }}
        time={{
          createAt: user?.createAt && ymdhms(user?.createAt),
          updateAt: user?.updateAt && ymdhms(user?.updateAt),
        }}
        operators={operators}
        context={{ user }}
      />
    </>
  );
};

export default OrganizationUserDetailLayout;
