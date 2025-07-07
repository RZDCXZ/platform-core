import { Form, Input } from 'antd';
import { FormInstance } from 'antd/es/form/Form';
import { useState } from 'react';

import { checkSMSTemplateBelongProject } from 'src/features/push/message';
import { getSMSTemplate } from 'src/features/push/sms-template';
import { validateMongoId } from 'src/lib/validate';

const SMSForm: React.FC<{ parentField: number; form: FormInstance }> = ({ parentField, form }) => {
  const [signatureDisabled, setSignatureDisabled] = useState(false);

  return (
    <>
      <Form.Item
        label="短信模版 ID"
        name={[parentField, 'smsTemplateId']}
        rules={[
          { required: true, message: '请输入短信模版ID' },
          { validator: validateMongoId, message: '请输入有效的短信模版ID' },
          // 自定义归属校验
          {
            async validator(_rule, _value) {
              const projectId = form.getFieldValue('projectId');
              // 输入为空时，清空签名并允许编辑
              if (!_value) {
                if (form.getFieldValue(['channelConfig', parentField, 'signatureId']) !== '') {
                  form.setFieldValue(['channelConfig', parentField, 'signatureId'], '');
                }
                setSignatureDisabled(false);
                return Promise.resolve();
              }
              if (!projectId) return Promise.resolve();
              // 归属校验
              const res = await checkSMSTemplateBelongProject(_value, projectId);
              if (!res.success) {
                if (form.getFieldValue(['channelConfig', parentField, 'signatureId']) !== '') {
                  form.setFieldValue(['channelConfig', parentField, 'signatureId'], '');
                }
                setSignatureDisabled(false);
                return Promise.reject(new Error('请输入该项目内的短信模版ID'));
              }
              // 校验通过后自动赋值短信签名
              try {
                const smsTemplate = await getSMSTemplate(_value);
                console.log('smsTemplate', smsTemplate);
                if (smsTemplate?.smsSignature?.id) {
                  form.setFieldValue(['channelConfig', parentField, 'signatureId'], smsTemplate.smsSignature.id);
                  setSignatureDisabled(true);
                } else {
                  setSignatureDisabled(false);
                }
              } catch (e) {
                setSignatureDisabled(false);
              }
              return Promise.resolve();
            },
          },
        ]}
      >
        <Input placeholder="请输入" allowClear />
      </Form.Item>
      <Form.Item
        label="短信签名 ID"
        name={[parentField, 'signatureId']}
        rules={[
          { required: true, message: '请输入短信签名' },
          { validator: validateMongoId, message: '请输入有效的短信签名ID' },
        ]}
      >
        <Input placeholder="请输入" allowClear disabled={signatureDisabled} />
      </Form.Item>
    </>
  );
};

export default SMSForm;
