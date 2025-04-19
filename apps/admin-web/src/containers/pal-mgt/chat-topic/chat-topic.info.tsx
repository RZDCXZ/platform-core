import { Card, ColorPicker, Descriptions, Image } from 'antd';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { AssetContent } from 'src/features/asset';

import { OutletContextData } from './type';

const ChatTopicInfoPage: React.FC = () => {
  const { chatTopic } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card title="基本信息">
        <Descriptions column={1}>
          <Descriptions.Item label="聊天主题 ID">{chatTopic.id}</Descriptions.Item>
          <Descriptions.Item label="聊天主题头像">
            {chatTopic.avatarUrl ? (
              <Image src={chatTopic.avatarUrl} alt="avatar" width={100} height={100} style={{ objectFit: 'cover' }} />
            ) : (
              <div />
            )}
          </Descriptions.Item>
          <Descriptions.Item label="聊天主题封面图">
            {chatTopic.coverImageUrl ? (
              <Image
                src={chatTopic.coverImageUrl}
                alt="cover"
                width={100}
                height={100}
                style={{ objectFit: 'cover' }}
              />
            ) : (
              <div />
            )}
          </Descriptions.Item>
          <Descriptions.Item label="副标题">{chatTopic.subtitle ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="聊天主题简介">{chatTopic.description ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="虚拟设备数量">{chatTopic.virtualDeviceCount ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="提示词">{chatTopic.prompt ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="预训练大模型">
            {chatTopic.tunedLLM ? chatTopic.tunedLLM.name : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="主题颜色">
            <ColorPicker defaultValue={chatTopic.themeColor} showText disabled />
          </Descriptions.Item>
          <Descriptions.Item label="头像">
            {chatTopic.mediaAssets && chatTopic.mediaAssets.avatar ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = chatTopic.mediaAssets.avatar[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="广告头像">
            {chatTopic.mediaAssets && chatTopic.mediaAssets.advertiseAvatar ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = chatTopic.mediaAssets.advertiseAvatar[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="封面图">
            {chatTopic.mediaAssets && chatTopic.mediaAssets.cover ? (
              <div style={{ display: 'flex', gap: 10 }}>
                {['image', 'gif', 'riv', 'mp4'].map((type) => {
                  const asset = chatTopic.mediaAssets.cover[type];
                  return asset ? <AssetContent file={{ type: asset.mimeType, url: asset.url }} preview={true} /> : null;
                })}
              </div>
            ) : (
              <div>无</div>
            )}
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageBox>
  );
};

const PageBox = styled.div`
  width: 100%;
`;

export default ChatTopicInfoPage;
