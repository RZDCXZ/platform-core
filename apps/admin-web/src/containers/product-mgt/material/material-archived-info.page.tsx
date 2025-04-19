import { ProductOutlined } from '@ant-design/icons';
import { Card, Descriptions, Flex, message, Popconfirm, Spin, Typography } from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import styled from 'styled-components';

import defaultMaterialPicture from 'src/assets/default-material.png';
import DetailLayout, { OperatorProps } from 'src/components/detail-layout';
import ErrorBoundary from 'src/components/error-boundary';
import { InfoDescriptions } from 'src/components/info-descriptions';
import {
  toMaterialColorColor,
  toMaterialColorText,
  toMaterialTextureText,
  toMaterialTypeText,
  useMaterial,
} from 'src/features/material';
import { ymdhms } from 'src/lib/lang/time';
import { useApi } from 'src/lib/react-api';
import { pms } from 'src/services';

const MaterialArchivedInfoPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [, updateMaterial] = useApi(pms.updateMaterial, {
    onSuccess: () => {
      message.success('恢复成功');
      navigate('/product-mgt/materials/materials');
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
      customOp: (
        <Popconfirm
          placement="bottom"
          onConfirm={() => {
            updateMaterial({ materialId: id, body: { archived: false, archiveAt: null } });
          }}
          title="你确定要恢复这个物料吗?"
          okText="确定"
          cancelText="取消"
          disabled={!material?.archived}
        >
          <div>恢复</div>
        </Popconfirm>
      ),
    },
  ];

  return (
    <PageBox>
      <DetailLayout
        style={{ padding: '0 24px 24px 0' }}
        icon={<ProductOutlined />}
        title={{
          content: material.name,
        }}
        time={{
          createAt: material.createAt && ymdhms(material.createAt),
          updateAt: material.updateAt && ymdhms(material.updateAt),
        }}
        operators={operators}
      />

      <div style={{ marginTop: 24 }} />

      <Card title="基本信息">
        <InfoDescriptions column={1}>
          <Descriptions.Item label="物料 ID">{material?.id}</Descriptions.Item>
          <Descriptions.Item label="物料分类">
            {material?.type ? toMaterialTypeText(material?.type) : ''}
          </Descriptions.Item>
          <Descriptions.Item label="物料号">{material?.code}</Descriptions.Item>
          <Descriptions.Item label="物料材质">
            {material?.texture ? toMaterialTextureText(material?.texture) : ''}
          </Descriptions.Item>
          <Descriptions.Item label="物料颜色">
            <Flex gap={5} align="center">
              <Typography.Text>{material?.color ? toMaterialColorText(material?.color) : ''}</Typography.Text>
              <div
                style={{
                  width: '30px',
                  height: '15px',
                  backgroundColor: material?.color ? toMaterialColorColor(material?.color) : '',
                }}
              ></div>
            </Flex>
          </Descriptions.Item>
          {material?.description && (
            <Descriptions.Item className="multi-line-text" label="规格描述">
              {material?.description}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="图片">
            <img
              className="fit-contain"
              src={material && material.picture ? material.picture : defaultMaterialPicture}
              alt="product"
              width={128}
              height={128}
            />
          </Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default MaterialArchivedInfoPage;
