import { Card, Descriptions } from 'antd';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { InfoDescriptions } from 'src/components/info-descriptions';

import { OutletContextData } from './type';

const GearInfoPage: React.FC = () => {
  const { project, gear } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <InfoDescriptions>
          <Descriptions.Item label="EID">{gear.eid}</Descriptions.Item>
          <Descriptions.Item label="SN">{gear.sn}</Descriptions.Item>
          <Descriptions.Item label="绑定用户 ID">{gear.bindTo || '--'}</Descriptions.Item>
          <Descriptions.Item label="创建者">{gear.createBy}</Descriptions.Item>
          <Descriptions.Item label="所属项目">{project?.name || '--'}</Descriptions.Item>
        </InfoDescriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default GearInfoPage;
