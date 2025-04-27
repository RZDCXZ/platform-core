import { Card, Descriptions, Flex, Typography } from 'antd';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import defaultMaterialPicture from 'src/assets/default-material.png';
import { InfoDescriptions } from 'src/components/info-descriptions';
import {
  toMaterialColorColor,
  toMaterialColorText,
  toMaterialTextureText,
  toMaterialTypeText,
} from 'src/features/material';

import { OutletContextData } from './type';

const MaterialInfoPage: React.FC = () => {
  const { material } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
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
      <div style={{ marginTop: 12 }} />
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default MaterialInfoPage;
