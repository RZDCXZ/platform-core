import { Card, Descriptions, Space, Spin } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { InfoDescriptions } from 'src/components/info-descriptions';

import { OutletContextData } from './type';

const DeviceLogResourcePage: React.FC = () => {
  const { deviceLog } = useOutletContext<OutletContextData>();

  if (!deviceLog) return <Spin />;
  const {
    userIds,
    virtualDeviceIds,
    gearIds,
    characterIds,
    reportIds,
    achievementIds,
    achievementTypeIds,
    achievementProgressIds,
    chatTopicIds,
    userFigurineTokenIds,
  } = deviceLog;
  return (
    <PageBox>
      <Card title="涉及资源">
        <InfoDescriptions column={1}>
          {userIds.length > 0 && (
            <Descriptions.Item label="所涉用户">
              <Space split={<span>;</span>}>
                {userIds.map((userId, index) => (
                  <Link key={index} to={`/pal/users/${userId}/info`}>
                    {userId}
                  </Link>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {virtualDeviceIds.length > 0 && (
            <Descriptions.Item label="所涉虚拟设备">
              <Space split={<span>;</span>}>
                {virtualDeviceIds.map((virtualDeviceId, index) => (
                  <Link key={index} to={`/pal/virtual-devices/${virtualDeviceId}`}>
                    {virtualDeviceId}
                  </Link>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {gearIds.length > 0 && (
            <Descriptions.Item label="所涉物理设备">
              <Space split={<span>;</span>}>
                {gearIds.map((gearId, index) => (
                  <span key={index}>{gearId}</span>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {characterIds.length > 0 && (
            <Descriptions.Item label="所涉角色">
              <Space split={<span>;</span>}>
                {characterIds.map((characterId, index) => (
                  <Link key={index} to={`/pal/setting/characters/characters/${characterId}`}>
                    {characterId}
                  </Link>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {reportIds.length > 0 && (
            <Descriptions.Item label="所涉报告">
              <Space split={<span>;</span>}>
                {reportIds.map((reportId, index) => (
                  <span key={index}>{reportId}</span>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {achievementIds.length > 0 && (
            <Descriptions.Item label="所涉成就">
              <Space split={<span>;</span>}>
                {achievementIds.map((achievementId, index) => (
                  <span key={index}>{achievementId}</span>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {achievementTypeIds.length > 0 && (
            <Descriptions.Item label="所涉成就类别">
              <Space split={<span>;</span>}>
                {achievementTypeIds.map((achievementTypeId, index) => (
                  <span key={index}>{achievementTypeId}</span>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {achievementProgressIds.length > 0 && (
            <Descriptions.Item label="所涉成就进度">
              <Space split={<span>;</span>}>
                {achievementProgressIds.map((achievementProgressId, index) => (
                  <span key={index}>{achievementProgressId}</span>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {chatTopicIds.length > 0 && (
            <Descriptions.Item label="所涉聊天主题">
              <Space split={<span>;</span>}>
                {chatTopicIds.map((chatTopicId, index) => (
                  <Link key={index} to={`/pal/setting/characters/chat-topics/${chatTopicId}/info`}>
                    {chatTopicId}
                  </Link>
                ))}
              </Space>
            </Descriptions.Item>
          )}
          {userFigurineTokenIds.length > 0 && (
            <Descriptions.Item label="所涉 UFT">
              <Space split={<span>;</span>}>
                {userFigurineTokenIds.map((userFigurineTokenId, index) => (
                  <Link key={index} to={`/pal/toys/user-figurine-tokens/${userFigurineTokenId}/info`}>
                    {userFigurineTokenId}
                  </Link>
                ))}
              </Space>
            </Descriptions.Item>
          )}
        </InfoDescriptions>
      </Card>
      <div style={{ marginTop: 12 }} />
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default DeviceLogResourcePage;
