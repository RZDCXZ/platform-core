import { Form, Input, message } from 'antd';

import { MarkdownEditor } from 'src/components/markdown-editor/editor';
import { CommonUploader } from 'src/components/uploader/CommonUploader';

const EmailForm: React.FC = ({ parentField }: any) => {
  return (
    <Form.List name={[parentField, 'channelConfig']}>
      {() => {
        return (
          <>
            <Form.Item label="邮件标题" name="title" rules={[{ required: true, message: '请输入邮件标题' }]}>
              <Input placeholder="请输入" allowClear />
            </Form.Item>
            <Form.Item label="邮件内容" name="content" rules={[{ required: true, message: '请输入邮件内容' }]}>
              <MarkdownEditor placeholder="请输入内容" />
            </Form.Item>
            <Form.Item
              label="附件"
              name="attachments"
              rules={[
                {
                  validator: (_, value) => {
                    if (!value || !Array.isArray(value)) {
                      return Promise.resolve();
                    }

                    // 检查文件数量限制
                    if (value.length > 10) {
                      return Promise.reject(new Error('附件最多10个'));
                    }

                    // 计算总文件大小
                    const totalSize = value.reduce((sum: number, file: any) => {
                      const fileSize = file.size || 0; // 文件大小（字节）
                      return sum + fileSize;
                    }, 0);

                    const totalSizeMB = totalSize / (1024 * 1024);
                    if (totalSizeMB > 15) {
                      return Promise.reject(new Error('附件总大小不能超过15MB'));
                    }

                    return Promise.resolve();
                  },
                },
              ]}
            >
              <CommonUploader
                name={['channelConfig', parentField, 'attachments']}
                fileType="file"
                maxFiles={10}
                maxSize={10}
                maxTotalSize={15}
                multiple={true}
                onlyUrl={false}
                onError={(error) => {
                  message.error(error);
                }}
                formatter={(file) => ({
                  filename: file.name,
                  href: file.url,
                  contentType: file.type,
                  size: file.size,
                })}
                parser={(file) => {
                  return {
                    name: file.filename,
                    url: file.href,
                    type: file.contentType,
                    size: file.size,
                  };
                }}
              />
            </Form.Item>
            <Form.Item label="发件人名称" name="fromName">
              <Input placeholder="如：张三" allowClear />
            </Form.Item>
            <Form.Item label="回复地址" name="replyTo" rules={[{ type: 'email', message: '请输入有效的邮箱地址' }]}>
              <Input placeholder="如：reply@example.com" allowClear />
            </Form.Item>
          </>
        );
      }}
    </Form.List>
  );
};

export default EmailForm;
