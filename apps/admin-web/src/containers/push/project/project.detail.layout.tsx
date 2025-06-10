import { message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, LinkProps, OperatorProps } from 'src/components/detail-layout';
import { deletePushProject, getPushProject, PushProject, restorePushProject } from 'src/features/push/project';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type PushProjectDetailLayoutProps = {
  entities: Entry[];
};

const PushProjectDetailLayout: React.FC<PushProjectDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);

  const [data, setData] = useState<PushProject>();
  const getProjectsDetail = async () => {
    const res = await getPushProject(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getProjectsDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;
  const handleAction = async (id: string) => {
    if (data.deleteAt) {
      await restorePushProject(id);
      message.success('恢复删除成功');
    } else {
      await deletePushProject(id);
      message.success('删除成功');
    }
    navigate('/push/projects');
  };
  const links: LinkProps[] = [
    {
      url: `/push/messages?projectId=${id}`,
      label: '消息管理',
      disabled: !Boolean(id),
    },
    {
      url: `/push/channels?projectId=${id}`,
      label: '渠道管理',
      disabled: !Boolean(id),
    },
    {
      url: `/push/providers?projectId=${id}`,
      label: '供应商管理',
      disabled: !Boolean(id),
    },
    {
      url: `/push/recipients?projectId=${id}`,
      label: '收件人管理',
      disabled: !Boolean(id),
    },
  ];
  const operators: OperatorProps[] = [
    {
      url: `/push/projects/edit/${id}`,
      label: '编辑',
    },
    {
      url: `/push/projects/project-status/${id}`,
      label: '修改状态',
    },
    {
      customOp: <DeleteOperator func={() => handleAction(id)} isDeleted={data.deleteAt ? true : false} />,
    },
  ];

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: '项目',
          content: data.name,
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
          deleteAt: data.deleteAt && ymdhms(data.deleteAt),
        }}
        links={links}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ project: data }} />
    </>
  );
};

export default PushProjectDetailLayout;
