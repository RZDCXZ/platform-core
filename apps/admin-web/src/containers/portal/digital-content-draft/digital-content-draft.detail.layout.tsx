import { message, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Outlet, UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { DeleteOperator, OperatorProps } from 'src/components/detail-layout';
import {
  deleteDigitalContentDraft,
  DigitalContentDraft,
  getDigitalContentDraft,
} from 'src/features/digital-content-draft';
import { ymdhms } from 'src/lib/lang/time';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';

type DigitalContentDraftDetailLayoutProps = {
  entities: Entry[];
};

const DigitalContentDraftDetailLayout: React.FC<DigitalContentDraftDetailLayoutProps> = ({ entities }) => {
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<DigitalContentDraft>();
  const getDigitalContentDraftDetail = async () => {
    const res = await getDigitalContentDraft(id);
    setData(res);
    setLoading(false);
  };
  useEffect(() => {
    getDigitalContentDraftDetail();
  }, []);
  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');

  // 请求未结束
  if (loading) return <Spin />;
  const handleDelete = async (id: string) => {
    await deleteDigitalContentDraft(id);
    message.success('删除成功');
    navigate('/portal/digital-content-draft');
  };
  const operators: OperatorProps[] = [
    {
      label: '编辑',
      url: `/portal/digital-content-draft/edit/${id}`,
    },
    {
      label: '编辑备注',
      url: `/portal/digital-content-draft/edit-annotation/${id}`,
    },
    {
      label: '修改状态 ',
      url: `/portal/digital-content-draft/change-status/${id}`,
    },
    {
      label: '修改评审人',
      url: `/portal/digital-content-draft/edit-assignee/${id}`,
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
          content: `数字内容: ${data?.title}`,
        }}
        time={{
          createAt: data.createAt && ymdhms(data.createAt),
          updateAt: data.updateAt && ymdhms(data.updateAt),
        }}
        operators={operators}
      />
      <div style={{ marginTop: 24 }} />
      <Outlet context={{ digitalContentDraft: data }} />
    </>
  );
};

export default DigitalContentDraftDetailLayout;
