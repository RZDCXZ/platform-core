import { Card, Descriptions, Flex } from 'antd';
import { isArray } from 'lodash';
import { Link, useOutletContext } from 'react-router-dom';

import { MarkdownPreview } from 'src/components/markdown-editor/preview';
import {
  AppMsgChannelConfig,
  EmailMsgChannelConfig,
  InSiteMsgChannelConfig,
  MktEmailMsgChannelConfig,
  MktSmsMsgChannelConfig,
  SmsMsgChannelConfig,
  toAppPushActionText,
  toMessageChannelLable,
  toMessageStatusText,
} from 'src/features/push/message';
import { ymdhms } from 'src/lib/lang/time';

import { OutletContextData } from './type';

function MessageInfoPage() {
  const { message } = useOutletContext<OutletContextData>();

  return (
    <Flex wrap="wrap" gap={24} align="stretch">
      <Card className="item" title="基本信息" style={{ height: '100%', width: 'calc((100% - 24px)/2)' }}>
        <Descriptions column={1}>
          <Descriptions.Item label="消息 ID">{message.id ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="所属项目">
            <Link to={`/push/projects/${message?.project?.id}/info`}>{message?.project?.name}</Link>
          </Descriptions.Item>
          <Descriptions.Item label="消息标签">
            {isArray(message.tags) ? message.tags.join(', ') : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="状态">{toMessageStatusText(message.messageStatus)}</Descriptions.Item>
          <Descriptions.Item label="计划发送时间">{ymdhms(message.scheduledAt) ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="过期时间">{ymdhms(message.expiresAt) ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="收件人 ID">
            {isArray(message.recipient) ? message.recipient.join(', ') : '--'}
          </Descriptions.Item>
          <Descriptions.Item label="创建人">
            <Link to={`/organization/user/${message.createBy}/info`}>{message.createBy}</Link>
          </Descriptions.Item>
          {message.updateBy && (
            <Descriptions.Item label="更新人">
              <Link to={`/organization/user/${message.updateBy}/info`}>{message.updateBy}</Link>
            </Descriptions.Item>
          )}
          {message.deleteBy && (
            <Descriptions.Item label="删除人">
              <Link to={`/organization/user/${message.deleteBy}/info`}>{message.deleteBy}</Link>
            </Descriptions.Item>
          )}
        </Descriptions>
      </Card>

      <Card className="item" title="状态概览" style={{ height: '100%', width: 'calc((100% - 24px)/2)' }}>
        <Descriptions layout="vertical" bordered column={5}>
          <Descriptions.Item label="总接收者数">{message.statusSummary?.recipientCount ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="发送成功数">{message.statusSummary?.sentCount ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="送达数">{message.statusSummary?.deliveredCount ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="已读数">{message.statusSummary?.readCount ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="发送失败数">{message.statusSummary?.failedCount ?? '--'}</Descriptions.Item>
        </Descriptions>
      </Card>

      {Array.isArray(message.channelConfig) && message.channelConfig.length > 0 && (
        <Flex wrap="wrap" gap={24} align="flex-start" style={{ width: '100%', marginBottom: 24 }}>
          {message.channelConfig.map((channel, idx) => {
            // 根据 channelType 决定渲染逻辑
            switch (channel.channelType) {
              case 'SMS':
              case 'MKTSMS':
                // 类型断言确保属性存在
                const smsChannel = channel as SmsMsgChannelConfig | MktSmsMsgChannelConfig;
                return (
                  <Card
                    key={idx}
                    className="item"
                    title={`渠道：${toMessageChannelLable(channel.channelType)}${channel.language ? `（语言：${channel.language}）` : ''}`}
                    style={{ width: 'calc((100% - 24px)/2)' }}
                    bodyStyle={{ paddingBottom: 16 }}
                  >
                    <Descriptions column={1}>
                      <Descriptions.Item label="短信模板ID">
                        {smsChannel.smsTemplateId ? smsChannel.smsTemplateId : '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="签名ID">
                        {smsChannel.signatureId ? smsChannel.signatureId : '--'}
                      </Descriptions.Item>
                    </Descriptions>
                  </Card>
                );

              case 'EMAIL':
              case 'MKTEMAIL':
                // 类型断言确保属性存在
                const emailChannel = channel as EmailMsgChannelConfig | MktEmailMsgChannelConfig;
                return (
                  <Card
                    key={idx}
                    className="item"
                    title={`渠道：${toMessageChannelLable(channel.channelType)}${channel.language ? `（语言：${channel.language}）` : ''}`}
                    style={{ width: 'calc((100% - 24px)/2)' }}
                    bodyStyle={{ paddingBottom: 16 }}
                  >
                    <Descriptions column={1}>
                      <Descriptions.Item label="标题">
                        {emailChannel.title ? emailChannel.title : '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="内容">
                        {emailChannel.content ? <MarkdownPreview value={emailChannel.content} /> : <>--</>}
                      </Descriptions.Item>
                      {emailChannel.attachments && emailChannel.attachments.length > 0 && (
                        <Descriptions.Item label="附件">
                          <div>
                            {emailChannel.attachments.map((attachment, index) => (
                              <div key={index} style={{ marginBottom: 4 }}>
                                <a href={attachment.href} target="_blank" rel="noopener noreferrer">
                                  {attachment.filename}
                                </a>
                              </div>
                            ))}
                          </div>
                        </Descriptions.Item>
                      )}
                      {emailChannel.fromName && (
                        <Descriptions.Item label="发件人名称">{emailChannel.fromName}</Descriptions.Item>
                      )}
                      {emailChannel.replyTo && (
                        <Descriptions.Item label="回复地址">{emailChannel.replyTo}</Descriptions.Item>
                      )}
                    </Descriptions>
                  </Card>
                );

              case 'APPPUSH':
                const appChannel = channel as AppMsgChannelConfig;
                return (
                  <Card
                    key={idx}
                    className="item"
                    title={`渠道：${toMessageChannelLable(channel.channelType)}${channel.language ? `（语言：${channel.language}）` : ''}`}
                    style={{ width: 'calc((100% - 24px)/2)' }}
                    bodyStyle={{ paddingBottom: 16 }}
                  >
                    <Descriptions column={1}>
                      <Descriptions.Item label="推送标题">{appChannel.title || '--'}</Descriptions.Item>
                      <Descriptions.Item label="推送内容">{appChannel.content || '--'}</Descriptions.Item>
                      <Descriptions.Item label="角标数">{appChannel.badge || '--'}</Descriptions.Item>
                      <Descriptions.Item label="动作">
                        {toAppPushActionText(appChannel.action) || '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="动作内容">{appChannel.actionContent || '--'}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                );

              case 'INSITE':
                const inSiteChannel = channel as InSiteMsgChannelConfig;
                return (
                  <Card
                    key={idx}
                    className="item"
                    title={`渠道：${toMessageChannelLable(channel.channelType)}${channel.language ? `（语言：${channel.language}）` : ''}`}
                    style={{ width: 'calc((100% - 24px)/2)' }}
                    bodyStyle={{ paddingBottom: 16 }}
                  >
                    <Descriptions column={1}>
                      <Descriptions.Item label="标题">{inSiteChannel.title || '--'}</Descriptions.Item>
                      <Descriptions.Item label="内容">{inSiteChannel.content || '--'}</Descriptions.Item>
                      <Descriptions.Item label="HTML内容">{inSiteChannel.html || '--'}</Descriptions.Item>
                      <Descriptions.Item label="MARKDOWN内容">
                        {inSiteChannel.markdown ? <MarkdownPreview value={inSiteChannel.markdown} /> : <>--</>}
                      </Descriptions.Item>
                      <Descriptions.Item label="动作">
                        {toAppPushActionText(inSiteChannel.action) || '--'}
                      </Descriptions.Item>
                      <Descriptions.Item label="动作内容">{inSiteChannel.actionContent || '--'}</Descriptions.Item>
                    </Descriptions>
                  </Card>
                );

              default:
                return (
                  <Card
                    key={idx}
                    className="item"
                    title={`未知渠道：${channel.channelType}`}
                    style={{ width: 'calc((100% - 24px)/2)', marginBottom: 24 }}
                    bodyStyle={{ paddingBottom: 16 }}
                  >
                    <div>不支持显示的渠道类型</div>
                  </Card>
                );
            }
          })}
        </Flex>
      )}
    </Flex>
  );
}

export default MessageInfoPage;
