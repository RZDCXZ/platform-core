import { InboxMessage } from '@haivivi/pal-sdk-ts';
import { Card, Descriptions } from 'antd';
import { get } from 'lodash';
import { Link, useOutletContext } from 'react-router-dom';
import styled from 'styled-components';

import { InfoDescriptions } from 'src/components/info-descriptions';
import { MarkdownPreview } from 'src/components/markdown-editor/preview';
import { toInboxMessageStatusText } from 'src/features/inbox-message';
import { toPublishMessageResourceTypeText, toPublishMessageTypeText } from 'src/features/publish-message';

interface OutletContextData {
  inboxMessage: InboxMessage;
}

const InboxMessageInfoPage: React.FC = () => {
  const { inboxMessage } = useOutletContext<OutletContextData>();
  const { publishMessage } = inboxMessage;

  return (
    <PageBox>
      <Card>
        <InfoDescriptions column={1}>
          {inboxMessage && (
            <>
              <Descriptions.Item label="站内信ID">{inboxMessage.id}</Descriptions.Item>
              <Descriptions.Item label="收件人">
                <Link to={`/pal/users/${inboxMessage.uid}/info`}>{inboxMessage.uid?.slice(-6)}</Link>
              </Descriptions.Item>
              <Descriptions.Item label="状态">{toInboxMessageStatusText(inboxMessage.status)}</Descriptions.Item>
              <Descriptions.Item label="标题">{inboxMessage.title}</Descriptions.Item>
              <Descriptions.Item label="类型">{toPublishMessageTypeText(inboxMessage.type)}</Descriptions.Item>
              <Descriptions.Item label="副标题">{inboxMessage.subtitle}</Descriptions.Item>
              {publishMessage && (
                <>
                  <Descriptions.Item label="通知内容(txt)">{get(publishMessage, 'contentTxt', '--')}</Descriptions.Item>
                  <Descriptions.Item label="通知内容(md)">
                    {publishMessage.contentMd ? <MarkdownPreview value={publishMessage.contentMd} /> : <>--</>}
                  </Descriptions.Item>
                  <Descriptions.Item label="URL">{get(publishMessage, 'url', '--')}</Descriptions.Item>
                  <Descriptions.Item label="资源" contentStyle={{}}>
                    {publishMessage.resources && publishMessage.resources.length !== 0 ? (
                      <InfoDescriptions column={1} colon={false}>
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

export default InboxMessageInfoPage;
