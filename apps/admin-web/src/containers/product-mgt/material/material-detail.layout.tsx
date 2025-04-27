import { LaptopOutlined } from '@ant-design/icons';
import { message, Spin } from 'antd';
import { Popconfirm } from 'antd/lib';
import dayjs from 'dayjs';
import { UIMatch, useMatches, useNavigate, useParams } from 'react-router-dom';

import DetailLayout, { OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { useMaterial } from 'src/features/material';
import { ymdhms } from 'src/lib/lang/time';
import { useApi } from 'src/lib/react-api';
import { Entry, getMenuItems, RouteHandle } from 'src/lib/react-sitemap';
import { pms } from 'src/services';

type MaterialsDetailLayoutProps = {
  entities: Entry[];
};

const MaterialDetailLayout: React.FC<MaterialsDetailLayoutProps> = ({ entities }) => {
  const navigate = useNavigate();
  const matches = useMatches() as UIMatch<any, RouteHandle>[];
  const { id } = useParams();

  // 找到match的pathname中包含id的第一个match
  const findMatch = matches.find((match) => match.pathname.includes(id));
  const menuItems = getMenuItems(entities, findMatch.pathname + '/');
  const [, updateMaterial] = useApi(pms.updateMaterial, {
    onSuccess: () => {
      message.success('存档成功');
      navigate('/product-mgt/materials/archived');
    },
    onFailure: (err) => {
      message.error(err.message);
    },
  });
  const [{ result: material, fetched, error }] = useMaterial(id);
  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="物料" />;
  }

  const operators: OperatorProps[] = [
    {
      url: `/product-mgt/materials/materials/edit/${id}`,
      label: '编辑',
      disabled: !Boolean(id),
    },
    {
      customOp: (
        <Popconfirm
          placement="bottom"
          onConfirm={() => {
            updateMaterial({ materialId: id, body: { archived: true, archiveAt: dayjs().toISOString() } });
          }}
          title="你确定要将这个物料存档吗?"
          okText="确定"
          cancelText="取消"
          disabled={material?.archived}
        >
          <div>存档</div>
        </Popconfirm>
      ),
    },
  ];

  if (!fetched) {
    return <Spin />;
  }

  if (error) {
    return <ErrorBoundary error={error} resourceName="设备" />;
  }

  return (
    <>
      <DetailLayout
        menuItems={menuItems}
        title={{
          label: '物料名称',
          content: material?.name,
        }}
        icon={<LaptopOutlined />}
        time={{
          createAt: material?.createAt && ymdhms(material?.createAt),
          updateAt: material?.updateAt && ymdhms(material?.updateAt),
        }}
        operators={operators}
        context={{ material }}
      />
    </>
  );
};

export default MaterialDetailLayout;
