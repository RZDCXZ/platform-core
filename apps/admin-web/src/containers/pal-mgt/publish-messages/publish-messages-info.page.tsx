import { PublishMessage } from '@haivivi/pal-sdk-ts';
import { Card, Descriptions } from 'antd';
import { get } from 'lodash';
import { useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { InfoDescriptions } from 'src/components/info-descriptions';
import { MarkdownPreview } from 'src/components/markdown-editor/preview';
import { toPublishMessageResourceTypeText, toPublishMessageTypeText } from 'src/features/publish-message';

interface OutletContextData {
  publishMessage: PublishMessage;
}

const PublishMessageInfoPage: React.FC = () => {
  const { publishMessage } = useOutletContext<OutletContextData>();

  return (
    <PageBox>
      <Card>
        <InfoDescriptions column={1}>
          {publishMessage && (
            <>
              <Descriptions.Item label="通知 ID">{publishMessage.id}</Descriptions.Item>
              <Descriptions.Item label="标题">{publishMessage.title}</Descriptions.Item>
              <Descriptions.Item label="类型">{toPublishMessageTypeText(publishMessage.type)}</Descriptions.Item>
              <Descriptions.Item label="副标题">{publishMessage.subtitle}</Descriptions.Item>
              <Descriptions.Item label="通知内容(txt)">{get(publishMessage, 'contentTxt', '--')}</Descriptions.Item>
              <Descriptions.Item label="通知内容(md)">
                {publishMessage.contentMd ? <MarkdownPreview value={publishMessage.contentMd} /> : <>--</>}
              </Descriptions.Item>
              <Descriptions.Item label="URL">{get(publishMessage, 'url', '--')}</Descriptions.Item>
              <Descriptions.Item label="资源">
                {publishMessage.resources && publishMessage.resources.length !== 0 ? (
                  <InfoDescriptions size="small" column={1} colon={false}>
                    {publishMessage.resources.map((item, index) => (
                      <>
                        <Descriptions.Item key={index} label={toPublishMessageResourceTypeText(item.type)}>
                          {item.id}
                        </Descriptions.Item>
                      </>
                    ))}
                  </InfoDescriptions>
                ) : (
                  '--'
                )}
              </Descriptions.Item>
            </>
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

export default PublishMessageInfoPage;
