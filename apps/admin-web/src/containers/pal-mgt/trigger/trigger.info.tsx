import { TriggerType } from '@haivivi/pal-sdk-ts';
import { Card, Descriptions, Flex } from 'antd';
import { Link, useOutletContext } from 'react-router-dom';

import { AssetContent } from 'src/features/asset';
import { toTriggerText } from 'src/features/trigger';
import { parseFileTypeFromUrl } from 'src/lib/file/file-thumb';

import { OutletContextData } from './type';

function TriggerInfoPage() {
  const { trigger } = useOutletContext<OutletContextData>();
  const audiotype = parseFileTypeFromUrl(trigger.websiteSettings?.h201?.audioUrl ?? '');

  return (
    <>
      <Card title="基本信息">
        <Flex justify="space-between" gap={48}>
          <Descriptions column={1}>
            <Descriptions.Item label="唯一 KEY">{trigger.key ?? '--'}</Descriptions.Item>
            <Descriptions.Item label="类型">{toTriggerText(trigger.type)}</Descriptions.Item>
            <Descriptions.Item label="目标角色">
              <Link
                to={
                  trigger.type === TriggerType.CHAT_TOPIC
                    ? `/pal/setting/characters/chat-topics/${trigger.target}/info`
                    : `/pal/setting/characters/characters/${trigger.target}/info`
                }
              >
                {trigger.target}
              </Link>
            </Descriptions.Item>
            <Descriptions.Item label="触发器描述">{trigger.description ?? '--'}</Descriptions.Item>
            <Descriptions.Item label="头像">
              {trigger.websiteSettings && trigger.websiteSettings?.h201?.avatar ? (
                <div style={{ display: 'flex', gap: 10 }}>
                  {['image', 'gif', 'riv', 'mp4'].map((type, index) => {
                    const asset = trigger.websiteSettings?.h201?.avatar[type];
                    return asset ? (
                      <AssetContent file={{ type: asset?.url.type, url: asset?.url.url }} preview={true} />
                    ) : null;
                  })}
                </div>
              ) : (
                <div>无</div>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="签名">
              {trigger.websiteSettings && trigger.websiteSettings?.h201?.signature ? (
                <div style={{ display: 'flex', gap: 10 }}>
                  {['image', 'gif', 'riv', 'mp4'].map((type) => {
                    const asset = trigger.websiteSettings?.h201?.signature[type];
                    return asset ? (
                      <AssetContent file={{ type: asset.url.type, url: asset.url.url }} preview={true} />
                    ) : null;
                  })}
                </div>
              ) : (
                <div>无</div>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="展示音频">
              {trigger.websiteSettings?.h201?.audioUrl ? (
                <AssetContent
                  file={{
                    type: audiotype,
                    url: trigger.websiteSettings?.h201?.audioUrl,
                  }}
                  preview={true}
                />
              ) : (
                <div>无</div>
              )}
            </Descriptions.Item>
            {/* <Descriptions.Item label="展示音频">{trigger?.websiteSettings?.h201?.audioUrl}</Descriptions.Item> */}

            <Descriptions.Item label="购买链接">{trigger.websiteSettings?.h201?.buyLink ?? '--'}</Descriptions.Item>
            <Descriptions.Item label="跳转链接">{trigger.websiteSettings?.redirectTo ?? '--'}</Descriptions.Item>
          </Descriptions>
        </Flex>
      </Card>
    </>
  );
}

export default TriggerInfoPage;
