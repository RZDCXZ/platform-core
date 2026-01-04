import { message, Spin } from "antd";
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from "react-router-dom";

import DetailLayout, { DeleteOperator, LinkProps, OperatorProps } from "src/components/detail-layout";
import ErrorBoundary from "src/components/error-boundary";
import { useCharacter } from "src/features/character";
import { ymdhms } from "src/lib/lang/time";
import { Entry, getMenuItems, RouteHandle } from "src/lib/react-sitemap";
import { pal } from "src/services";

type CharacterDetailLayoutProps = {
  entities: Entry[];
};

const CharacterDetailLayout: React.FC<CharacterDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();

  const [{ result: character, fetched, error }] = useCharacter(id);

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + "/");

  // 请求未结束
  if (!fetched) return <Spin />;
  // 请求结束但没有数据
  if (error) {
    return <ErrorBoundary error={error} resourceName="角色" />;
  }

  const handleDelete = (id: string) => {
    pal.deleteCharacter({ characterId: id }).then(() => {
      message.success("删除成功");
      navigate("/pal/setting/characters/characters");
    });
  };
  const links: LinkProps[] = [
    {
      url: `/pal/virtual-devices?_sort=-createAt&_offset=0&characterId=${id}`,
      label: "虚拟设备使用",
      disabled: !Boolean(id),
    },
  ];
  const operators: OperatorProps[] = [
    {
      url: `/pal/setting/characters/characters/edit/${id}`,
      label: "编辑",
      disabled: !Boolean(id),
    },
    {
      customOp: <DeleteOperator func={() => handleDelete(id)} />,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          content: character.name,
        }}
        time={{
          createAt: character.createAt && ymdhms(character.createAt),
          updateAt: character.updateAt && ymdhms(character.updateAt),
        }}
        operators={operators}
        links={links}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ character }} />
    </>
  );
};

export default CharacterDetailLayout;
