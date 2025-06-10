import { Card, Descriptions, Divider, Flex, Image, Space } from 'antd';
import { isArray } from 'lodash';
import { Link, useOutletContext } from 'react-router-dom';

import { AssetDisplay } from 'src/components/uploader';
import { toAppPushActionText, toMessageStatusText } from 'src/features/push/message';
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
          <Descriptions.Item label="状态">{toMessageStatusText(message.status)}</Descriptions.Item>
          <Descriptions.Item label="计划发送时间">{ymdhms(message.scheduledAt) ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="过期时间">{ymdhms(message.expiresAt) ?? '--'}</Descriptions.Item>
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
        <Descriptions column={1}>
          <Descriptions.Item label="总接收者数">{message.statusSummary?.total ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="发送成功数">{message.statusSummary?.sent ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="送达数">{message.statusSummary?.delivered ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="已读数">{message.statusSummary?.read ?? '--'}</Descriptions.Item>
          <Descriptions.Item label="发送失败数">{message.statusSummary?.failed ?? '--'}</Descriptions.Item>
        </Descriptions>
      </Card>

      {message.contents?.appPush ? (
        <Card
          title={`渠道: 推送通知(ID:${message.contents.appPush?.channel?.id ?? '--'})`}
          style={{ height: '100%', width: 'calc((100% - 24px)/2)' }}
        >
          {message.contents.appPush.languageItems.map((a, index) => (
            <div key={index}>
              <Descriptions column={1}>
                <Descriptions.Item label="语言">{a.languageCode ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="推送标题">{a.title ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="推送内容">{a.body ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="图标">
                  {a.icon ? (
                    <Image src={a.icon} alt="icon" width={100} height={100} style={{ objectFit: 'cover' }} />
                  ) : (
                    <div />
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="大图">
                  {a.imageUrl ? (
                    <Image src={a.imageUrl} alt="imageUrl" width={100} height={100} style={{ objectFit: 'cover' }} />
                  ) : (
                    <div />
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="提示音">{a.sound ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="角标数">{a.badge ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="动作类型">{toAppPushActionText(a.action?.type) ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="动作值">{a.action?.value ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="显示样式">{a.displayStyle ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="显示类型">{a.displayType ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="额外数据">{a.extras ?? '--'}</Descriptions.Item>
              </Descriptions>
              {index !== message.contents.appPush.languageItems.length - 1 && <Divider />}
            </div>
          ))}
        </Card>
      ) : null}

      {message.contents?.sms ? (
        <Card
          title={`渠道: 短信(ID:${message.contents.sms.channel?.id ?? '--'})`}
          style={{ height: '100%', width: 'calc((100% - 24px)/2)' }}
        >
          {message.contents.sms.languageItems.map((s, index) => (
            <div key={index}>
              <Descriptions column={1}>
                <Descriptions.Item label="语言">{s.languageCode ?? '--'}</Descriptions.Item>
                {/* <Descriptions.Item label="短信内容">{s.template.content ?? '--'}</Descriptions.Item> */}
                <Descriptions.Item label="短信签名">{s.signature ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="短信模版 ID">{s.template.id ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="模版变量">{s.variables ?? '--'}</Descriptions.Item>
              </Descriptions>
              {index !== message.contents.sms.languageItems.length - 1 && <Divider />}
            </div>
          ))}
        </Card>
      ) : null}

      {message.contents?.email ? (
        <Card
          title={`渠道: 电子邮件(ID:${message.contents.email.channel?.id ?? '--'})`}
          style={{ height: '100%', width: 'calc((100% - 24px)/2)' }}
        >
          {message.contents.email.languageItems.map((e, index) => (
            <div key={index}>
              <Descriptions column={1}>
                <Descriptions.Item label="语言">{e.languageCode ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="邮件主题">{e.subject ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="纯文本内容">{e.textBody ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="HTML内容">{e.htmlBody ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="附件">
                  {e.attachments && (
                    <Space align="start">
                      {e.attachments.map((a, index) => (
                        <Flex key={index} vertical align="center" style={{ maxWidth: 100 }}>
                          <AssetDisplay file={{ type: a?.contentType, url: a?.content }} preview={true} />
                          <span>{a.name}</span>
                        </Flex>
                      ))}
                    </Space>
                  )}
                </Descriptions.Item>
                <Descriptions.Item label="发件人邮箱">{e.from?.email ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="发件人名称">{e.from?.name ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="回复地址">{e.replyTo ?? '--'}</Descriptions.Item>
              </Descriptions>
              {index !== message.contents.email.languageItems.length - 1 && <Divider />}
            </div>
          ))}
        </Card>
      ) : null}
      {message.contents?.inbox ? (
        <Card
          title={`渠道: 应用内消息(ID:${message.contents.inbox.channel?.id ?? '--'})`}
          style={{ height: '100%', width: 'calc((100% - 24px)/2)' }}
        >
          {message.contents.inbox.languageItems.map((e, index) => (
            <div key={index}>
              <Descriptions column={1}>
                <Descriptions.Item label="语言">{e?.languageCode ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="标题">{e?.title ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="内容">{e?.content ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="HTML内容">{e?.html ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="动作类型">{toAppPushActionText(e?.action?.type) ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="动作值">{e?.action?.value ?? '--'}</Descriptions.Item>
                <Descriptions.Item label="是否置顶">{e?.isPinned ? '是' : '否'}</Descriptions.Item>
                <Descriptions.Item label="过期时间">{e?.expireAfter ?? '--'}</Descriptions.Item>
              </Descriptions>
              {index !== message.contents.inbox.languageItems.length - 1 && <Divider />}
            </div>
          ))}
        </Card>
      ) : null}
    </Flex>
  );
}

export default MessageInfoPage;
